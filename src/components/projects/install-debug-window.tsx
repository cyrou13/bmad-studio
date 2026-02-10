"use client";

import { useEffect, useState, useRef } from "react";
import { ChevronDown, ChevronUp, Terminal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useSocket } from "@/hooks/use-socket";
import { cn } from "@/lib/utils";

interface LogEntry {
  source: string;
  text: string;
  isError: boolean;
  timestamp: string;
}

interface InstallDebugWindowProps {
  projectId: string;
  projectName: string;
  onClose: () => void;
}

export function InstallDebugWindow({ projectId, projectName, onClose }: InstallDebugWindowProps) {
  const socket = useSocket();
  const [isExpanded, setIsExpanded] = useState(true);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [autoScroll, setAutoScroll] = useState(true);

  useEffect(() => {
    if (!socket) return;

    // Join project room
    socket.emit("join:project", projectId);

    // Listen for log events
    socket.on("install:log", (data: { projectId: string; source: string; text: string; isError: boolean; timestamp: string }) => {
      if (data.projectId !== projectId) return;

      setLogs((prev) => [
        ...prev,
        {
          source: data.source,
          text: data.text,
          isError: data.isError,
          timestamp: data.timestamp,
        },
      ]);
    });

    return () => {
      socket.off("install:log");
    };
  }, [socket, projectId]);

  // Auto-scroll to bottom when new logs arrive
  useEffect(() => {
    if (autoScroll && scrollRef.current) {
      const container = scrollRef.current;
      container.scrollTop = container.scrollHeight;
    }
  }, [logs, autoScroll]);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const target = e.currentTarget;
    const isAtBottom = Math.abs(target.scrollHeight - target.scrollTop - target.clientHeight) < 10;
    setAutoScroll(isAtBottom);
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString("en-US", { hour12: false, hour: "2-digit", minute: "2-digit", second: "2-digit" });
  };

  const stripAnsi = (text: string) => {
    // Remove ANSI escape codes for cleaner display
    return text.replace(/\x1B\[[0-9;]*[a-zA-Z]/g, "");
  };

  return (
    <Card className="w-full">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Terminal className="h-5 w-5 text-muted-foreground" />
            <CardTitle className="text-lg">
              Installation Debug: {projectName}
            </CardTitle>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsExpanded(!isExpanded)}
            >
              {isExpanded ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </Button>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>

      {isExpanded && (
        <CardContent className="pt-0">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>{logs.length} log entries</span>
              <span className={cn(autoScroll && "text-primary")}>
                {autoScroll ? "Auto-scroll: ON" : "Auto-scroll: OFF (scroll to bottom to enable)"}
              </span>
            </div>

            <div
              ref={scrollRef}
              className="h-[400px] w-full rounded-md border bg-muted/30 overflow-y-auto p-4"
              onScroll={handleScroll}
            >
              <div className="font-mono text-xs space-y-1">
                {logs.length === 0 ? (
                  <div className="text-muted-foreground italic">
                    Waiting for installation logs...
                  </div>
                ) : (
                  logs.map((log, index) => (
                    <div
                      key={index}
                      className={cn(
                        "whitespace-pre-wrap break-words",
                        log.isError && "text-destructive font-semibold"
                      )}
                    >
                      <span className="text-muted-foreground">
                        [{formatTime(log.timestamp)}]
                      </span>
                      {" "}
                      <span className="text-primary font-semibold">
                        [{log.source}]
                      </span>
                      {" "}
                      {stripAnsi(log.text)}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </CardContent>
      )}
    </Card>
  );
}
