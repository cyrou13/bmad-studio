import { LogEntry } from "./log-entry";
import { AgentCommandsList } from "./agent-commands-list";
import { ScrollText } from "lucide-react";
import type { LogEvent } from "@/types/stream-events";

interface LogsPanelProps {
  logs: LogEvent[];
  agentName: string;
  agentCommands: string[];
  logsEndRef?: React.RefObject<HTMLDivElement>;
}

export function LogsPanel({ logs, agentName, agentCommands, logsEndRef }: LogsPanelProps) {
  return (
    <div className="flex flex-col h-full" data-testid="logs-panel">
      {/* Agent commands */}
      <AgentCommandsList commands={agentCommands} agentName={agentName} />

      {/* Logs list */}
      <div className="flex-1 overflow-y-auto bg-background">
        {logs.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center p-8">
            <ScrollText className="h-16 w-16 text-muted-foreground mb-4" />
            <p className="text-base text-muted-foreground font-semibold">
              Tool execution logs will appear here
            </p>
          </div>
        ) : (
          <>
            {logs.map((log, index) => (
              <LogEntry key={`${log.timestamp}-${index}`} log={log} />
            ))}
            <div ref={logsEndRef} />
          </>
        )}
      </div>
    </div>
  );
}
