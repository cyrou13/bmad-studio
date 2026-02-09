import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function sanitizePath(p: string): string {
  if (p.includes("..") || p.startsWith("/") || p.includes("\0")) {
    throw new Error("Invalid path: potential path traversal detected");
  }
  return p.replace(/\\/g, "/");
}

export function getWorkspaceRoot(): string {
  return process.env.WORKSPACE_ROOT || "./workspaces";
}
