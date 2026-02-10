export interface FileNode {
  name: string;
  path: string; // relative to project root
  type: "file" | "directory";
  extension?: string;
  size?: number;
  children?: FileNode[];
}
