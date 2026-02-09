import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { discoverAgents } from "@/lib/claude-code/agent-discovery";

// GET /api/agents/[projectId] - Get available agents for a project
export async function GET(
  req: Request,
  { params }: { params: { projectId: string } }
) {
  try {
    // Get project to get its path
    const project = await prisma.project.findUnique({
      where: { id: params.projectId },
    });

    if (!project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    // Discover agents in the project
    const agents = await discoverAgents(project.path);

    return NextResponse.json({ agents });
  } catch (error) {
    console.error(`[API] GET /api/agents/${params.projectId} error:`, error);
    return NextResponse.json(
      { error: "Failed to discover agents" },
      { status: 500 }
    );
  }
}
