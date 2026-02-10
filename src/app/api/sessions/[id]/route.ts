import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { processManager } from "@/lib/claude-code/process-manager";
import { sessionStore } from "@/lib/claude-code/session-store";
import { z } from "zod";

const updateSessionSchema = z.object({
  status: z.enum(["stop", "complete"]),
});

/**
 * GET /api/sessions/[id]
 * Get session details with messages
 */
export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await prisma.session.findUnique({
      where: { id: params.id },
      include: {
        project: {
          select: {
            id: true,
            name: true,
            path: true,
          },
        },
      },
    });

    if (!session) {
      return NextResponse.json({ error: "Session not found" }, { status: 404 });
    }

    // Parse messages JSON
    let messages = [];
    try {
      messages = JSON.parse(session.messages as string);
      console.log(`[API] Loaded ${messages.length} messages for session ${params.id}`);
    } catch (error) {
      console.error("[API] Failed to parse messages JSON:", error);
      messages = [];
    }

    return NextResponse.json({
      session: {
        ...session,
        messages,
      },
    });
  } catch (error) {
    console.error("Get session error:", error);
    return NextResponse.json(
      { error: "Failed to get session" },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/sessions/[id]
 * Update session status (stop or complete)
 */
export async function PATCH(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const body = await req.json();
    const data = updateSessionSchema.parse(body);

    const session = await prisma.session.findUnique({
      where: { id: params.id },
    });

    if (!session) {
      return NextResponse.json({ error: "Session not found" }, { status: 404 });
    }

    if (data.status === "stop") {
      // Kill the process
      await processManager.killSession(params.id);
      sessionStore.updateStatus(params.id, "completed");

      // Update DB
      const updatedSession = await prisma.session.update({
        where: { id: params.id },
        data: { status: "completed" },
      });

      return NextResponse.json({ session: updatedSession });
    }

    if (data.status === "complete") {
      // Mark as completed
      sessionStore.updateStatus(params.id, "completed");

      const updatedSession = await prisma.session.update({
        where: { id: params.id },
        data: { status: "completed" },
      });

      return NextResponse.json({ session: updatedSession });
    }

    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }

    console.error("Update session error:", error);
    return NextResponse.json(
      { error: "Failed to update session" },
      { status: 500 }
    );
  }
}
