import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { buildFileTree } from "@/lib/files/tree-builder";
import path from "path";
import fs from "fs";

const OUTPUT_FOLDER = "bmad-outputs";

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const projectId = params.id;

    // Fetch project to get workspace path
    const project = await prisma.project.findUnique({
      where: { id: projectId },
    });

    if (!project) {
      return NextResponse.json(
        { error: "Project not found" },
        { status: 404 }
      );
    }

    // Build file tree from output directory only
    const outputPath = path.join(project.path, OUTPUT_FOLDER);

    // Check if output directory exists
    if (!fs.existsSync(outputPath)) {
      return NextResponse.json({ tree: [] });
    }

    const tree = await buildFileTree(outputPath);

    return NextResponse.json({ tree });
  } catch (error) {
    console.error("Error fetching file tree:", error);
    return NextResponse.json(
      { error: "Failed to fetch file tree" },
      { status: 500 }
    );
  }
}
