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
    <div className="flex flex-col h-full border-l">
      {/* Agent commands */}
      <AgentCommandsList commands={agentCommands} agentName={agentName} />

      {/* Logs list */}
      <div className="flex-1 overflow-y-auto">
        {logs.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center p-8">
            <ScrollText className="h-12 w-12 text-muted-foreground mb-3" />
            <p className="text-sm text-muted-foreground">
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
