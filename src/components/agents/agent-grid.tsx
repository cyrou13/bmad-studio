import { Bot } from "lucide-react";
import { AgentCard } from "./agent-card";
import type { Agent } from "@/types/agent";

interface AgentGridProps {
  agents: Agent[];
  projectId: string;
}

export function AgentGrid({ agents, projectId }: AgentGridProps) {
  if (agents.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center border-2 border-dashed rounded-lg">
        <Bot className="h-12 w-12 text-muted-foreground mb-3" />
        <h3 className="text-lg font-semibold mb-1">No agents found</h3>
        <p className="text-sm text-muted-foreground max-w-sm">
          BMAD agents will appear here once installation is complete.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {agents.map((agent) => (
        <AgentCard key={agent.slug} agent={agent} projectId={projectId} />
      ))}
    </div>
  );
}
