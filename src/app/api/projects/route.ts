import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { createProjectSchema } from "@/lib/validators";
import { slugify, getWorkspaceRoot, sanitizePath } from "@/lib/utils";
import { getIO } from "@/lib/socket";
import { installBmad } from "@/lib/bmad/installer";
import { validateBmadInstallation } from "@/lib/bmad/config-reader";
import { mkdir, rm } from "fs/promises";
import { join } from "path";
import { ZodError } from "zod";

async function triggerBmadInstallation(
  projectId: string,
  config: {
    projectPath: string;
    userName: string;
    dialogLang: "en" | "fr";
    outputLang: "en" | "fr";
    hasBmad: boolean;
    hasBmadMd: boolean;
  }
) {
  const io = getIO();
  const room = `project:${projectId}`;

  try {
    // Emit initial progress
    io.to(room).emit("install:step", {
      projectId,
      step: "Creating workspace",
      status: "done",
    });

    // Run installation with progress and log streaming
    await installBmad({
      ...config,
      onProgress: (step, status) => {
        io.to(room).emit("install:step", {
          projectId,
          step,
          status,
        });
      },
      onLog: (source, text, isError) => {
        io.to(room).emit("install:log", {
          projectId,
          source,
          text,
          isError,
          timestamp: new Date().toISOString(),
        });
      },
    });

    // Validate installation
    const isValid = await validateBmadInstallation(config.projectPath);

    if (isValid) {
      // Update project status to ready
      await prisma.project.update({
        where: { id: projectId },
        data: { status: "ready" },
      });

      io.to(room).emit("install:complete", { projectId });
    } else {
      throw new Error("BMAD installation validation failed");
    }
  } catch (error) {
    console.error("[Installation] Error:", error);

    // Update project status to error
    await prisma.project.update({
      where: { id: projectId },
      data: { status: "error" },
    });

    // Emit error event
    io.to(room).emit("install:error", {
      projectId,
      error: error instanceof Error ? error.message : "Unknown error",
    });

    // Optionally rollback: delete workspace directory
    try {
      await rm(config.projectPath, { recursive: true, force: true });
      console.log(`[Installation] Rolled back workspace: ${config.projectPath}`);
    } catch (rmError) {
      console.error("[Installation] Rollback failed:", rmError);
    }
  }
}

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

    // Trigger BMAD installation asynchronously
    triggerBmadInstallation(project.id, {
      projectPath,
      userName: data.userName,
      dialogLang: data.dialogLang,
      outputLang: data.outputLang,
      hasBmad: data.hasBmad,
      hasBmadMd: data.hasBmadMd,
    }).catch((error) => {
      console.error("[API] BMAD installation failed:", error);
    });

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
