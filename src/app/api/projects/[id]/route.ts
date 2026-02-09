import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { rm } from "fs/promises";

// GET /api/projects/[id] - Get a single project
export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const project = await prisma.project.findUnique({
      where: { id: params.id },
      include: {
        sessions: {
          orderBy: { createdAt: "desc" },
          take: 10,
        },
      },
    });

    if (!project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    return NextResponse.json({ project });
  } catch (error) {
    console.error(`[API] GET /api/projects/${params.id} error:`, error);
    return NextResponse.json(
      { error: "Failed to fetch project" },
      { status: 500 }
    );
  }
}

// DELETE /api/projects/[id] - Delete a project
export async function DELETE(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    // Get project to get its path
    const project = await prisma.project.findUnique({
      where: { id: params.id },
    });

    if (!project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    // Delete from database (cascade will delete sessions)
    await prisma.project.delete({
      where: { id: params.id },
    });

    // Delete workspace directory
    try {
      await rm(project.path, { recursive: true, force: true });
    } catch (err) {
      console.error("[API] Failed to delete workspace directory:", err);
      // Don't fail the API call if directory deletion fails
      // The project is already deleted from DB
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error(`[API] DELETE /api/projects/${params.id} error:`, error);
    return NextResponse.json(
      { error: "Failed to delete project" },
      { status: 500 }
    );
  }
}
