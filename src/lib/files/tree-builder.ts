import fs from "fs/promises";
import path from "path";
import type { FileNode } from "@/types/file";

const EXCLUDED_DIRS = new Set([
  "node_modules",
  ".git",
  ".next",
  "__pycache__",
  "dist",
  "build",
  ".cache",
  "coverage",
]);

/**
 * Sanitize a file path to prevent directory traversal attacks
 */
export function sanitizePath(inputPath: string): string | null {
  // Reject null bytes
  if (inputPath.includes("\0")) {
    return null;
  }

  // Reject absolute paths
  if (path.isAbsolute(inputPath)) {
    return null;
  }

  // Normalize the path
  const normalized = path.normalize(inputPath);

  // Reject paths that try to go up (..)
  if (normalized.startsWith("..") || normalized.includes(`${path.sep}..${path.sep}`)) {
    return null;
  }

  return normalized;
}

/**
 * Get file extension without the dot
 */
function getExtension(filename: string): string | undefined {
  const ext = path.extname(filename);
  return ext ? ext.slice(1).toLowerCase() : undefined;
}

/**
 * Build a file tree from a directory
 */
export async function buildFileTree(
  rootPath: string,
  relativePath: string = ""
): Promise<FileNode[]> {
  const fullPath = path.join(rootPath, relativePath);

  try {
    const entries = await fs.readdir(fullPath, { withFileTypes: true });
    const nodes: FileNode[] = [];

    for (const entry of entries) {
      // Skip excluded directories
      if (entry.isDirectory() && EXCLUDED_DIRS.has(entry.name)) {
        continue;
      }

      // Skip hidden files (except .claude)
      if (entry.name.startsWith(".") && entry.name !== ".claude") {
        continue;
      }

      const entryRelativePath = relativePath
        ? path.join(relativePath, entry.name)
        : entry.name;
      const entryFullPath = path.join(fullPath, entry.name);

      if (entry.isDirectory()) {
        // Recursively build tree for directories
        const children = await buildFileTree(rootPath, entryRelativePath);
        nodes.push({
          name: entry.name,
          path: entryRelativePath,
          type: "directory",
          children,
        });
      } else {
        // Get file stats
        const stats = await fs.stat(entryFullPath);
        nodes.push({
          name: entry.name,
          path: entryRelativePath,
          type: "file",
          extension: getExtension(entry.name),
          size: stats.size,
        });
      }
    }

    // Sort: directories first (alphabetical), then files (alphabetical)
    nodes.sort((a, b) => {
      if (a.type === b.type) {
        return a.name.localeCompare(b.name);
      }
      return a.type === "directory" ? -1 : 1;
    });

    return nodes;
  } catch (error) {
    console.error(`Error building file tree for ${fullPath}:`, error);
    return [];
  }
}
