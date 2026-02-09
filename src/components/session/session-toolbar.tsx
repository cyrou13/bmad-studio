"use client";

import { ArrowLeft, Square, Bot } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useRouter } from "next/navigation";

interface SessionToolbarProps {
  agentName: string;
  status: "thinking" | "ready" | "done" | "error";
  projectId: string;
  onStop: () => void;
}

export function SessionToolbar({ agentName, status, projectId, onStop }: SessionToolbarProps) {
  const router = useRouter();

  const statusConfig = {
    thinking: { label: "Thinking", className: "bg-blue-500/10 text-blue-500" },
    ready: { label: "Ready", className: "bg-green-500/10 text-green-500" },
    done: { label: "Completed", className: "bg-gray-500/10 text-gray-500" },
    error: { label: "Error", className: "bg-red-500/10 text-red-500" },
  };

  const config = statusConfig[status];

  return (
    <div className="border-b bg-background p-3 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => router.push(`/projects/${projectId}`)}
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="flex items-center gap-2">
          <Bot className="h-5 w-5 text-muted-foreground" />
          <span className="font-semibold">{agentName}</span>
        </div>
        <Badge variant="outline" className={config.className}>
          <span className="h-1.5 w-1.5 rounded-full bg-current mr-1.5" />
          {config.label}
        </Badge>
      </div>

      <div className="flex items-center gap-2">
        {status !== "done" && status !== "error" && (
          <Button variant="outline" size="sm" onClick={onStop}>
            <Square className="h-3.5 w-3.5 mr-1.5" />
            Stop
          </Button>
        )}
      </div>
    </div>
  );
}
