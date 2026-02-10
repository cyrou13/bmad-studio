import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { sanitizePath } from "@/lib/files/tree-builder";
import { createFileStream, createZipArchive, getMimeType } from "@/lib/files/downloader";
import path from "path";
import fs from "fs";
import { Readable } from "stream";

const OUTPUT_FOLDER = "bmad-outputs";

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const projectId = params.id;
    const searchParams = request.nextUrl.searchParams;
    const filePath = searchParams.get("path");
    const isZip = searchParams.get("zip") === "true";

    // Fetch project
    const project = await prisma.project.findUnique({
      where: { id: projectId },
    });

    if (!project) {
      return NextResponse.json(
        { error: "Project not found" },
        { status: 404 }
      );
    }

    // Output directory path
    const outputPath = path.join(project.path, OUTPUT_FOLDER);
    const docsPath = path.join(project.path, "docs");

    // Check if at least one directory exists
    if (!fs.existsSync(outputPath) && !fs.existsSync(docsPath)) {
      return NextResponse.json(
        { error: "No files directory found" },
        { status: 404 }
      );
    }

    // Handle ZIP download (download entire output folder only for now)
    if (isZip) {
      if (!fs.existsSync(outputPath)) {
        return NextResponse.json(
          { error: "Output directory not found" },
          { status: 404 }
        );
      }

      const archive = createZipArchive(outputPath, `${project.name}-outputs`);

      // Convert archiver stream to web stream
      const stream = Readable.toWeb(archive as any) as ReadableStream;

      return new NextResponse(stream, {
        headers: {
          "Content-Type": "application/zip",
          "Content-Disposition": `attachment; filename="${project.name}.zip"`,
        },
      });
    }

    // Handle single file download
    if (!filePath) {
      return NextResponse.json(
        { error: "File path is required" },
        { status: 400 }
      );
    }

    // Sanitize path
    const sanitized = sanitizePath(filePath);
    if (!sanitized) {
      return NextResponse.json(
        { error: "Invalid file path" },
        { status: 400 }
      );
    }

    // Determine which base directory to use
    let basePath: string;
    let relativePath: string;

    if (sanitized.startsWith("docs/") || sanitized.startsWith("docs\\")) {
      basePath = docsPath;
      relativePath = sanitized.substring(5); // Remove "docs/" prefix
    } else if (sanitized.startsWith(OUTPUT_FOLDER + "/") || sanitized.startsWith(OUTPUT_FOLDER + "\\")) {
      basePath = outputPath;
      relativePath = sanitized.substring(OUTPUT_FOLDER.length + 1); // Remove "bmad-outputs/" prefix
    } else {
      // Default to output path for backwards compatibility
      basePath = outputPath;
      relativePath = sanitized;
    }

    const fullPath = path.join(basePath, relativePath);

    // Verify file exists and is within allowed directories
    const isInOutputPath = fullPath.startsWith(outputPath);
    const isInDocsPath = fullPath.startsWith(docsPath);

    if (!isInOutputPath && !isInDocsPath) {
      return NextResponse.json(
        { error: "Invalid file path" },
        { status: 400 }
      );
    }

    if (!fs.existsSync(fullPath)) {
      return NextResponse.json(
        { error: "File not found" },
        { status: 404 }
      );
    }

    // Stream file
    const fileStream = createFileStream(fullPath);
    const filename = path.basename(fullPath);
    const mimeType = getMimeType(filename);

    // Convert node stream to web stream
    const stream = Readable.toWeb(fileStream) as ReadableStream;

    return new NextResponse(stream, {
      headers: {
        "Content-Type": mimeType,
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    });
  } catch (error) {
    console.error("Error downloading file:", error);
    return NextResponse.json(
      { error: "Failed to download file" },
      { status: 500 }
    );
  }
}
