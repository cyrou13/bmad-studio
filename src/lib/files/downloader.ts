import fs from "fs";
import path from "path";
import archiver from "archiver";
import type { ReadStream } from "fs";

const EXCLUDED_PATTERNS = [
  "node_modules",
  ".git",
  ".next",
  "__pycache__",
  "dist",
  "build",
  ".cache",
  "coverage",
];

/**
 * Check if a path should be excluded from ZIP
 */
function shouldExclude(filePath: string): boolean {
  const parts = filePath.split(path.sep);
  return parts.some((part) => EXCLUDED_PATTERNS.includes(part));
}

/**
 * Create a readable stream for a single file
 */
export function createFileStream(filePath: string): ReadStream {
  return fs.createReadStream(filePath);
}

/**
 * Create a ZIP archive of a directory
 * Returns an archiver instance that can be piped to a response
 */
export function createZipArchive(rootPath: string, projectName: string): archiver.Archiver {
  const archive = archiver("zip", {
    zlib: { level: 9 }, // Maximum compression
  });

  // Error handling
  archive.on("error", (err) => {
    throw err;
  });

  // Add files to archive
  const addToArchive = (dirPath: string, archivePath: string = "") => {
    const entries = fs.readdirSync(dirPath, { withFileTypes: true });

    for (const entry of entries) {
      const fullPath = path.join(dirPath, entry.name);
      const relativePath = archivePath
        ? path.join(archivePath, entry.name)
        : entry.name;

      // Skip excluded patterns
      if (shouldExclude(relativePath)) {
        continue;
      }

      // Skip hidden files (except .claude)
      if (entry.name.startsWith(".") && entry.name !== ".claude") {
        continue;
      }

      if (entry.isDirectory()) {
        addToArchive(fullPath, relativePath);
      } else {
        archive.file(fullPath, { name: relativePath });
      }
    }
  };

  addToArchive(rootPath);
  archive.finalize();

  return archive;
}

/**
 * Get MIME type based on file extension
 */
export function getMimeType(filename: string): string {
  const ext = path.extname(filename).toLowerCase();
  const mimeTypes: Record<string, string> = {
    ".txt": "text/plain",
    ".md": "text/markdown",
    ".json": "application/json",
    ".js": "application/javascript",
    ".ts": "application/typescript",
    ".tsx": "application/typescript",
    ".jsx": "application/javascript",
    ".html": "text/html",
    ".css": "text/css",
    ".yaml": "text/yaml",
    ".yml": "text/yaml",
    ".xml": "application/xml",
    ".pdf": "application/pdf",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".gif": "image/gif",
    ".svg": "image/svg+xml",
    ".zip": "application/zip",
  };

  return mimeTypes[ext] || "application/octet-stream";
}
