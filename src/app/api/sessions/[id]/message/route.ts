import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { processManager } from "@/lib/claude-code/process-manager";
import { sessionStore } from "@/lib/claude-code/session-store";
import { getIO } from "@/lib/socket";
import { z } from "zod";

const sendMessageSchema = z.object({
  message: z.string().min(1),
});

/**
 * POST /api/sessions/[id]/message
 * Send a message to an existing session using --resume
 */
export async function POST(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const body = await req.json();
    const data = sendMessageSchema.parse(body);

    // Get session
    const session = await prisma.session.findUnique({
      where: { id: params.id },
      include: {
        project: true,
      },
    });

    if (!session) {
      return NextResponse.json({ error: "Session not found" }, { status: 404 });
    }

    // Allow resuming completed/stopped sessions
    if (session.status === "error") {
      return NextResponse.json(
        { error: "Cannot resume a session that ended in error" },
        { status: 400 }
      );
    }

    // Reactivate session if needed
    if (session.status !== "active") {
      await prisma.session.update({
        where: { id: params.id },
        data: { status: "active" },
      });
      sessionStore.register(params.id, session.projectId, session.agentSlug);
    }

    // Add user message to DB
    const messages = JSON.parse(session.messages as string);
    messages.push({
      role: "user",
      content: data.message,
      timestamp: Date.now(),
    });

    await prisma.session.update({
      where: { id: params.id },
      data: { messages: JSON.stringify(messages) },
    });

    // Get Socket.IO instance
    const io = getIO();

    // Emit user message to room
    io.to(`session:${params.id}`).emit("session:event", {
      channel: "chat",
      role: "user",
      content: data.message,
      timestamp: Date.now(),
    });

    // Send message via process manager
    processManager
      .sendMessage(
        params.id,
        data.message,
        session.project.path,
        (event) => {
          // Emit event to session room
          io.to(`session:${params.id}`).emit("session:event", event);
          sessionStore.touch(params.id);

          // If it's a chat event, save to DB
          if (event.channel === "chat") {
            // IMPORTANT: Reload messages from DB to get the latest state
            // (other requests may have added messages in the meantime)
            prisma.session
              .findUnique({
                where: { id: params.id },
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

                return prisma.session.update({
                  where: { id: params.id },
                  data: { messages: JSON.stringify(messages) },
                });
              })
              .catch(console.error);
          }
        },
        (error) => {
          // Emit error
          io.to(`session:${params.id}`).emit("session:error", {
            message: error.message,
          });
        },
        () => {
          // Message processing complete
          io.to(`session:${params.id}`).emit("session:ready");
        }
      )
      .catch((error) => {
        console.error("Failed to send message:", error);
        io.to(`session:${params.id}`).emit("session:error", {
          message: error.message,
        });
      });

    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }

    console.error("Send message error:", error);
    return NextResponse.json(
      { error: "Failed to send message" },
      { status: 500 }
    );
  }
}
