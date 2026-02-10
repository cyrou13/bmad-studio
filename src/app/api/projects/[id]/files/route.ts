import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { buildFileTree } from "@/lib/files/tree-builder";
import type { FileNode } from "@/types/file";
import path from "path";
import fs from "fs";

const OUTPUT_FOLDER = "bmad-outputs";

/**
 * Add a prefix to all paths in the file tree
 */
function prefixPaths(nodes: FileNode[], prefix: string): FileNode[] {
  return nodes.map(node => ({
    ...node,
    path: `${prefix}/${node.path}`,
    children: node.children ? prefixPaths(node.children, prefix) : undefined,
  }));
}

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

    // Build file tree from output directory and docs directory
    const outputPath = path.join(project.path, OUTPUT_FOLDER);
    const docsPath = path.join(project.path, "docs");

    const tree: any[] = [];

    // Add bmad-outputs if exists
    if (fs.existsSync(outputPath)) {
      const outputTree = await buildFileTree(outputPath);
      if (outputTree.length > 0) {
        tree.push({
          name: OUTPUT_FOLDER,
          path: OUTPUT_FOLDER,
          type: "directory",
          children: prefixPaths(outputTree, OUTPUT_FOLDER),
        });
      }
    }

    // Add docs if exists
    if (fs.existsSync(docsPath)) {
      const docsTree = await buildFileTree(docsPath);
      if (docsTree.length > 0) {
        tree.push({
          name: "docs",
          path: "docs",
          type: "directory",
          children: prefixPaths(docsTree, "docs"),
        });
      }
    }

    return NextResponse.json({ tree });
  } catch (error) {
    console.error("Error fetching file tree:", error);
    return NextResponse.json(
      { error: "Failed to fetch file tree" },
      { status: 500 }
    );
  }
}
