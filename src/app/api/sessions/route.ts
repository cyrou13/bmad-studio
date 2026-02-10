import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { processManager } from "@/lib/claude-code/process-manager";
import { sessionStore } from "@/lib/claude-code/session-store";
import { getIO } from "@/lib/socket";
import { v4 as uuidv4 } from "uuid";
import { z } from "zod";

const createSessionSchema = z.object({
  projectId: z.string().cuid(),
  agentSlug: z.string().min(1),
});

/**
 * GET /api/sessions?projectId=xxx&agentSlug=xxx&activeOnly=true
 * List all sessions for a project, optionally filtered by agent
 */
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const projectId = searchParams.get("projectId");
    const agentSlug = searchParams.get("agentSlug");
    const activeOnly = searchParams.get("activeOnly") === "true";

    if (!projectId) {
      return NextResponse.json(
        { error: "projectId is required" },
        { status: 400 }
      );
    }

    const where: any = { projectId };

    if (agentSlug) {
      where.agentSlug = agentSlug;
    }

    if (activeOnly) {
      where.status = "active";
    }

    const sessions = await prisma.session.findMany({
      where,
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ sessions });
  } catch (error) {
    console.error("Failed to fetch sessions:", error);
    return NextResponse.json(
      { error: "Failed to fetch sessions" },
      { status: 500 }
    );
  }
}

/**
 * POST /api/sessions
 * Create a new agent session and launch it
 */
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const data = createSessionSchema.parse(body);

    // Check if there's already an active session (use sessionStore as source of truth)
    // Note: With Claude CLI, processes exit after each message, so we can't rely on process existence
    const activeSessionId = sessionStore.getActiveSessionId();
    if (activeSessionId) {
      const activeSessionMeta = sessionStore.get(activeSessionId);
      if (activeSessionMeta && activeSessionMeta.status === "active") {
        return NextResponse.json(
          { error: "Another session is already active. Stop it before starting a new one." },
          { status: 409 }
        );
      } else {
        // Stale session - clear it
        console.log("[API] Clearing stale session:", activeSessionId);
        sessionStore.remove(activeSessionId);
      }
    }

    // Get project
    const project = await prisma.project.findUnique({
      where: { id: data.projectId },
    });

    if (!project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    // Get agent name - for now, just format the slug nicely
    // In a real implementation, we'd fetch this from agent metadata
    const agentName = data.agentSlug
      .split("-")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");

    // Create session in DB
    const sessionId = uuidv4();
    const session = await prisma.session.create({
      data: {
        id: sessionId,
        projectId: data.projectId,
        agentSlug: data.agentSlug,
        agentName,
        status: "active",
        messages: JSON.stringify([]),
      },
    });

    // Register in session store
    sessionStore.register(sessionId, data.projectId, data.agentSlug);

    // Get Socket.IO instance
    const io = getIO();

    // Spawn Claude Code process
    processManager
      .spawnSession(
        sessionId,
        data.agentSlug,
        project.path,
        (event) => {
          // Emit event to session room
          io.to(`session:${sessionId}`).emit("session:event", event);
          sessionStore.touch(sessionId);

          // If it's a chat event, save to DB
          if (event.channel === "chat") {
            prisma.session
              .findUnique({
                where: { id: sessionId },
                select: { messages: true },
              })
              .then((currentSession) => {
                if (!currentSession) return;

                const messages = JSON.parse(currentSession.messages as string);
                messages.push({
                  role: event.role,
                  content: event.content,
                  timestamp: event.timestamp,
                });

                console.log(`[API] Saving message for session ${sessionId}, total: ${messages.length}`);

                return prisma.session.update({
                  where: { id: sessionId },
                  data: { messages: JSON.stringify(messages) },
                });
              })
              .catch(console.error);
          }
        },
        (error) => {
          // Emit error
          io.to(`session:${sessionId}`).emit("session:error", {
            message: error.message,
          });
          sessionStore.updateStatus(sessionId, "error");
          // Ensure cleanup
          sessionStore.remove(sessionId);

          // Update DB
          prisma.session
            .update({
              where: { id: sessionId },
              data: { status: "error" },
            })
            .catch(console.error);
        },
        () => {
          // Session ended
          io.to(`session:${sessionId}`).emit("session:ended");
          sessionStore.updateStatus(sessionId, "completed");
          // Ensure cleanup
          sessionStore.remove(sessionId);

          // Update DB
          prisma.session
            .update({
              where: { id: sessionId },
              data: { status: "completed" },
            })
            .catch(console.error);
        }
      )
      .catch((error) => {
        console.error("Failed to spawn session:", error);
        sessionStore.updateStatus(sessionId, "error");
        io.to(`session:${sessionId}`).emit("session:error", {
          message: error.message,
        });
      });

    return NextResponse.json({ session }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }

    console.error("Session creation error:", error);
    return NextResponse.json(
      { error: "Failed to create session" },
      { status: 500 }
    );
  }
}
