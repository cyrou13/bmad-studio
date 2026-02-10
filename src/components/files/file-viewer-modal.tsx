"use client";

import { X, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FileViewer } from "./file-viewer";
import { FileIcon } from "./file-icon";
import type { FileNode } from "@/types/file";

interface FileViewerModalProps {
  file: FileNode | null;
  projectId: string;
  onClose: () => void;
}

export function FileViewerModal({ file, projectId, onClose }: FileViewerModalProps) {
  if (!file) return null;

  const handleDownload = () => {
    const url = `/api/projects/${projectId}/files/download?path=${encodeURIComponent(file.path)}`;
    window.open(url, "_blank");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-5xl max-h-[90vh] bg-white dark:bg-gray-900 rounded-lg shadow-xl flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <FileIcon type={file.type} extension={file.extension} className="h-5 w-5 flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <h2 className="font-semibold text-lg truncate">{file.name}</h2>
              <p className="text-sm text-muted-foreground truncate">{file.path}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <Button
              variant="outline"
              size="sm"
              onClick={handleDownload}
            >
              <Download className="h-4 w-4 mr-2" />
              Download
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
            >
              <X className="h-5 w-5" />
            </Button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto">
          <FileViewer
            file={file}
            projectId={projectId}
            onDownload={handleDownload}
          />
        </div>
      </div>
    </div>
  );
}
