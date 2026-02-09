import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { createProjectSchema } from "@/lib/validators";
import { slugify, getWorkspaceRoot, sanitizePath } from "@/lib/utils";
import { mkdir } from "fs/promises";
import { join } from "path";
import { ZodError } from "zod";

// GET /api/projects - List all projects
export async function GET() {
  try {
    const projects = await prisma.project.findMany({
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ projects });
  } catch (error) {
    console.error("[API] GET /api/projects error:", error);
    return NextResponse.json(
      { error: "Failed to fetch projects" },
      { status: 500 }
    );
  }
}

// POST /api/projects - Create a new project
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const data = createProjectSchema.parse(body);

    // Check if name already exists
    const existingProject = await prisma.project.findFirst({
      where: { name: data.name },
    });

    if (existingProject) {
      return NextResponse.json(
        { error: "A project with this name already exists" },
        { status: 400 }
      );
    }

    // Generate slug from name
    const slug = slugify(data.name);

    // Create workspace directory
    const workspaceRoot = getWorkspaceRoot();
    const projectPath = join(workspaceRoot, slug);

    try {
      await mkdir(projectPath, { recursive: true });
    } catch (err) {
      console.error("[API] Failed to create workspace directory:", err);
      return NextResponse.json(
        { error: "Failed to create workspace directory" },
        { status: 500 }
      );
    }

    // Create project in database
    const project = await prisma.project.create({
      data: {
        name: data.name,
        description: data.description,
        path: projectPath,
        hasBmad: data.hasBmad,
        hasBmadMd: data.hasBmadMd,
        userName: data.userName,
        dialogLang: data.dialogLang,
        outputLang: data.outputLang,
        status: "creating",
      },
    });

    // TODO: Trigger BMAD installation (Sprint 2)
    // For now, just return the project
    return NextResponse.json({ project }, { status: 201 });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: "Validation error", details: error.errors },
        { status: 400 }
      );
    }

    console.error("[API] POST /api/projects error:", error);
    return NextResponse.json(
      { error: "Failed to create project" },
      { status: 500 }
    );
  }
}
