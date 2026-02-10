import { CheckCircle2, Circle, AlertCircle, Terminal } from "lucide-react";
import type { LogEvent } from "@/types/stream-events";

interface LogEntryProps {
  log: LogEvent;
}

export function LogEntry({ log }: LogEntryProps) {
  const statusIcons = {
    running: <Circle className="h-5 w-5 text-blue-600 animate-pulse" />,
    done: <CheckCircle2 className="h-5 w-5 text-green-600" />,
    error: <AlertCircle className="h-5 w-5 text-red-600" />,
  };

  const StatusIcon = log.status ? statusIcons[log.status] : <Terminal className="h-5 w-5 text-muted-foreground" />;

  return (
    <div className="border-b last:border-b-0 p-4 hover:bg-muted/20 transition-colors" data-testid="log-entry">
      <div className="flex items-start gap-4">
        <div className="mt-1">{StatusIcon}</div>
        <div className="flex-1 min-w-0">
          {log.tool && (
            <div className="font-bold text-base mb-1.5 text-foreground">
              {log.type === "tool_use" ? "→" : "←"} {log.tool}
            </div>
          )}
          {log.type === "error" && (
            <div className="font-bold text-base text-red-700 dark:text-red-300 mb-1.5">
              Error
            </div>
          )}
          {log.type === "system" && (
            <div className="font-bold text-base text-muted-foreground mb-1.5">
              System
            </div>
          )}
          <div className="text-sm text-foreground whitespace-pre-wrap break-all leading-relaxed">
            {log.content}
          </div>
          {log.input && Object.keys(log.input).length > 0 && (
            <details className="mt-2">
              <summary className="text-sm text-muted-foreground cursor-pointer hover:text-foreground font-semibold">
                Parameters
              </summary>
              <pre className="mt-2 text-sm bg-muted/50 p-3 rounded overflow-x-auto border font-mono">
                {JSON.stringify(log.input, null, 2)}
              </pre>
            </details>
          )}
        </div>
      </div>
    </div>
  );
}
