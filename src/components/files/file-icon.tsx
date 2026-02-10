import {
  File,
  FileText,
  FileCode,
  Braces,
  FileSliders,
  GitBranch,
  Globe,
  Image,
  Terminal,
  Folder,
  FolderOpen,
} from "lucide-react";

interface FileIconProps {
  type: "file" | "directory";
  extension?: string;
  isOpen?: boolean;
  className?: string;
}

export function FileIcon({ type, extension, isOpen, className = "h-4 w-4" }: FileIconProps) {
  if (type === "directory") {
    const Icon = isOpen ? FolderOpen : Folder;
    return <Icon className={`${className} text-gray-400`} />;
  }

  // Map extensions to icons and colors
  const iconMap: Record<string, { Icon: any; color: string }> = {
    md: { Icon: FileText, color: "text-blue-500" },
    ts: { Icon: FileCode, color: "text-yellow-500" },
    tsx: { Icon: FileCode, color: "text-yellow-500" },
    js: { Icon: FileCode, color: "text-yellow-500" },
    jsx: { Icon: FileCode, color: "text-yellow-500" },
    json: { Icon: Braces, color: "text-orange-500" },
    yaml: { Icon: FileSliders, color: "text-purple-500" },
    yml: { Icon: FileSliders, color: "text-purple-500" },
    mmd: { Icon: GitBranch, color: "text-green-500" },
    mermaid: { Icon: GitBranch, color: "text-green-500" },
    html: { Icon: Globe, color: "text-cyan-500" },
    css: { Icon: Globe, color: "text-cyan-500" },
    png: { Icon: Image, color: "text-pink-500" },
    jpg: { Icon: Image, color: "text-pink-500" },
    jpeg: { Icon: Image, color: "text-pink-500" },
    svg: { Icon: Image, color: "text-pink-500" },
    sh: { Icon: Terminal, color: "text-gray-500" },
    bash: { Icon: Terminal, color: "text-gray-500" },
  };

  const ext = extension?.toLowerCase() || "";
  const config = iconMap[ext] || { Icon: File, color: "text-gray-400" };

  return <config.Icon className={`${className} ${config.color}`} />;
}
