"use client";

import { useState, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";
import { Loader2, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { FileNode } from "@/types/file";

interface FileViewerProps {
  file: FileNode;
  projectId: string;
  onDownload?: () => void;
}

export function FileViewer({ file, projectId, onDownload }: FileViewerProps) {
  const [content, setContent] = useState<string>("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchFileContent();
  }, [file.path]);

  const fetchFileContent = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `/api/projects/${projectId}/files/download?path=${encodeURIComponent(file.path)}`
      );

      if (!response.ok) {
        throw new Error("Failed to load file");
      }

      // Check if it's an image
      const contentType = response.headers.get("Content-Type") || "";
      if (contentType.startsWith("image/")) {
        // Don't load content for images, we'll use the URL directly
        setIsLoading(false);
        return;
      }

      const text = await response.text();
      setContent(text);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load file");
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-center">
        <p className="text-red-500 mb-4">{error}</p>
        {onDownload && (
          <Button onClick={onDownload} variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Download File
          </Button>
        )}
      </div>
    );
  }

  const ext = file.extension?.toLowerCase();
  const imageUrl = `/api/projects/${projectId}/files/download?path=${encodeURIComponent(file.path)}`;

  // Render based on file type
  if (["png", "jpg", "jpeg", "svg", "gif"].includes(ext || "")) {
    return (
      <div className="flex items-center justify-center p-4">
        <img src={imageUrl} alt={file.name} className="max-w-full h-auto rounded" />
      </div>
    );
  }

  if (ext === "md") {
    return (
      <div className="prose prose-sm dark:prose-invert max-w-none p-6">
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          rehypePlugins={[rehypeRaw]}
        >
          {content}
        </ReactMarkdown>
      </div>
    );
  }

  if (["ts", "tsx", "js", "jsx", "json", "yaml", "yml", "html", "css", "sh", "bash", "py", "java", "c", "cpp", "go", "rs", "sql"].includes(ext || "")) {
    const languageMap: Record<string, string> = {
      ts: "typescript",
      tsx: "tsx",
      js: "javascript",
      jsx: "jsx",
      json: "json",
      yaml: "yaml",
      yml: "yaml",
      html: "html",
      css: "css",
      sh: "bash",
      bash: "bash",
      py: "python",
      java: "java",
      c: "c",
      cpp: "cpp",
      go: "go",
      rs: "rust",
      sql: "sql",
    };

    return (
      <div className="text-sm">
        <SyntaxHighlighter
          language={languageMap[ext] || "text"}
          style={oneDark}
          showLineNumbers
          customStyle={{
            margin: 0,
            borderRadius: "0.5rem",
            fontSize: "0.875rem",
          }}
        >
          {content}
        </SyntaxHighlighter>
      </div>
    );
  }

  if (ext === "txt" || !ext) {
    return (
      <pre className="p-6 text-sm font-mono whitespace-pre-wrap overflow-auto">
        {content}
      </pre>
    );
  }

  // Unsupported file type
  return (
    <div className="flex flex-col items-center justify-center h-64 text-center">
      <p className="text-muted-foreground mb-4">
        Preview not available for this file type
      </p>
      {onDownload && (
        <Button onClick={onDownload} variant="outline">
          <Download className="h-4 w-4 mr-2" />
          Download File
        </Button>
      )}
    </div>
  );
}
