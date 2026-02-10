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
    thinking: { label: "Thinking", className: "bg-blue-500/25 text-blue-700 dark:text-blue-300 border-blue-500/40 font-semibold" },
    ready: { label: "Ready", className: "bg-green-500/25 text-green-700 dark:text-green-300 border-green-500/40 font-semibold" },
    done: { label: "Completed", className: "bg-gray-500/25 text-gray-700 dark:text-gray-300 border-gray-500/40 font-semibold" },
    error: { label: "Error", className: "bg-red-500/25 text-red-700 dark:text-red-300 border-red-500/40 font-semibold" },
  };

  const config = statusConfig[status];

  return (
    <div className="border-b-2 bg-background p-5 flex items-center justify-between shadow-sm" data-testid="session-toolbar">
      <div className="flex items-center gap-5">
        <Button
          variant="ghost"
          size="lg"
          onClick={() => router.push(`/projects/${projectId}`)}
          className="hover:bg-muted h-11 w-11 p-0"
        >
          <ArrowLeft className="h-6 w-6" />
        </Button>
        <div className="flex items-center gap-3">
          <Bot className="h-6 w-6 text-primary" />
          <span className="font-bold text-lg">{agentName}</span>
        </div>
        <Badge variant="outline" className={`${config.className} px-3 py-1.5 text-sm`}>
          <span className="h-2.5 w-2.5 rounded-full bg-current mr-2 animate-pulse" />
          {config.label}
        </Badge>
      </div>

      <div className="flex items-center gap-2">
        {status !== "done" && status !== "error" && (
          <Button variant="outline" size="lg" onClick={onStop} className="font-semibold text-base h-11 px-6">
            <Square className="h-4 w-4 mr-2" />
            Stop
          </Button>
        )}
      </div>
    </div>
  );
}
