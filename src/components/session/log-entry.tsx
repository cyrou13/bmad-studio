import { CheckCircle2, Circle, AlertCircle, Terminal } from "lucide-react";
import type { LogEvent } from "@/types/stream-events";

interface LogEntryProps {
  log: LogEvent;
}

export function LogEntry({ log }: LogEntryProps) {
  const statusIcons = {
    running: <Circle className="h-4 w-4 text-blue-500 animate-pulse" />,
    done: <CheckCircle2 className="h-4 w-4 text-green-500" />,
    error: <AlertCircle className="h-4 w-4 text-red-500" />,
  };

  const StatusIcon = log.status ? statusIcons[log.status] : <Terminal className="h-4 w-4 text-muted-foreground" />;

  return (
    <div className="border-b last:border-b-0 p-3">
      <div className="flex items-start gap-2">
        <div className="mt-0.5">{StatusIcon}</div>
        <div className="flex-1 min-w-0">
          {log.tool && (
            <div className="font-semibold text-sm mb-1">
              {log.type === "tool_use" ? "→" : "←"} {log.tool}
            </div>
          )}
          {log.type === "error" && (
            <div className="font-semibold text-sm text-red-500 mb-1">
              Error
            </div>
          )}
          {log.type === "system" && (
            <div className="font-semibold text-sm text-muted-foreground mb-1">
              System
            </div>
          )}
          <div className="text-xs text-muted-foreground whitespace-pre-wrap break-all">
            {log.content}
          </div>
          {log.input && Object.keys(log.input).length > 0 && (
            <details className="mt-2">
              <summary className="text-xs text-muted-foreground cursor-pointer hover:text-foreground">
                Parameters
              </summary>
              <pre className="mt-1 text-xs bg-muted p-2 rounded overflow-x-auto">
                {JSON.stringify(log.input, null, 2)}
              </pre>
            </details>
          )}
        </div>
      </div>
    </div>
  );
}
