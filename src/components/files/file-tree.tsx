"use client";

import { useState } from "react";
import { ChevronRight, ChevronDown } from "lucide-react";
import { FileIcon } from "./file-icon";
import type { FileNode } from "@/types/file";

interface FileTreeProps {
  nodes: FileNode[];
  onFileSelect: (node: FileNode) => void;
  level?: number;
}

export function FileTree({ nodes, onFileSelect, level = 0 }: FileTreeProps) {
  return (
    <div className={level === 0 ? "" : "ml-4"}>
      {nodes.map((node) => (
        <FileTreeNode
          key={node.path}
          node={node}
          onFileSelect={onFileSelect}
          level={level}
        />
      ))}
    </div>
  );
}

interface FileTreeNodeProps {
  node: FileNode;
  onFileSelect: (node: FileNode) => void;
  level: number;
}

function FileTreeNode({ node, onFileSelect, level }: FileTreeNodeProps) {
  const [isOpen, setIsOpen] = useState(level === 0); // Open first level by default

  const handleClick = () => {
    if (node.type === "directory") {
      setIsOpen(!isOpen);
    } else {
      onFileSelect(node);
    }
  };

  return (
    <div>
      <div
        className="flex items-center gap-2 py-1.5 px-2 hover:bg-muted/50 rounded cursor-pointer transition-colors"
        onClick={handleClick}
      >
        {node.type === "directory" && (
          <div className="flex-shrink-0">
            {isOpen ? (
              <ChevronDown className="h-4 w-4 text-muted-foreground" />
            ) : (
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
            )}
          </div>
        )}
        {node.type === "file" && <div className="w-4" />}
        <FileIcon
          type={node.type}
          extension={node.extension}
          isOpen={isOpen}
          className="h-4 w-4 flex-shrink-0"
        />
        <span className="text-sm truncate font-medium">{node.name}</span>
        {node.type === "file" && node.size && (
          <span className="text-xs text-muted-foreground ml-auto flex-shrink-0">
            {formatBytes(node.size)}
          </span>
        )}
      </div>
      {node.type === "directory" && isOpen && node.children && (
        <FileTree
          nodes={node.children}
          onFileSelect={onFileSelect}
          level={level + 1}
        />
      )}
    </div>
  );
}

function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round(bytes / Math.pow(k, i)) + " " + sizes[i];
}
