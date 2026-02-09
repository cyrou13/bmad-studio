import { Terminal } from "lucide-react";

interface AgentCommandsListProps {
  commands: string[];
  agentName: string;
}

export function AgentCommandsList({ commands, agentName }: AgentCommandsListProps) {
  if (commands.length === 0) {
    return null;
  }

  return (
    <div className="border-b p-3 bg-muted/30">
      <div className="flex items-center gap-2 mb-2">
        <Terminal className="h-4 w-4 text-muted-foreground" />
        <span className="text-sm font-semibold">{agentName} Commands</span>
      </div>
      <div className="flex flex-wrap gap-1">
        {commands.map((cmd) => (
          <code
            key={cmd}
            className="text-xs px-2 py-0.5 rounded bg-muted text-muted-foreground"
          >
            {cmd}
          </code>
        ))}
      </div>
    </div>
  );
}
