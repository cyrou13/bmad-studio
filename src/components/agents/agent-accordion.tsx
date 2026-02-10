"use client";

import { useState } from "react";
import {
  ChevronDown,
  Bot,
  Play,
  Clock,
  BarChart3,
  Blocks,
  Palette,
  ClipboardList,
  Code,
  ShieldCheck,
  BookOpen,
  Crown,
  Users,
  TrendingUp,
  Activity,
  ShieldAlert,
  Database,
  UserCog,
  Eye,
  Award,
  Scale,
  AlertTriangle,
  Brain,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useRouter } from "next/navigation";
import type { Agent } from "@/types/agent";
import type { Session } from "@/types/session";

const ICON_COMPONENTS = {
  Bot,
  BarChart3,
  Blocks,
  Palette,
  ClipboardList,
  Code,
  ShieldCheck,
  BookOpen,
  Crown,
  Users,
  TrendingUp,
  Activity,
  ShieldAlert,
  Database,
  UserCog,
  Eye,
  Award,
  Scale,
  AlertTriangle,
  Brain,
};

interface AgentWithSessions extends Agent {
  sessions: Session[];
}

interface AgentAccordionProps {
  agents: Agent[];
  sessions: Session[];
  projectId: string;
}

// Agent priority for grouping and sorting
function getAgentPriority(slug: string): number {
  // Core workflow agents first
  if (slug.includes("master")) return 1;
  if (slug.match(/^bmm-(pm|architect|analyst)$/)) return 2;
  if (slug.match(/^bmm-(ux-designer|dev|qa)$/)) return 3;
  if (slug.match(/^bmm-(tech-writer|sm)$/)) return 4;
  if (slug.startsWith("bmm-")) return 5; // Other BMM agents

  // BMAD-MD agents second
  if (slug.startsWith("bmmd-")) return 6;

  // Workflows and utilities last
  if (!slug.startsWith("bmm") && !slug.includes("master")) return 7;

  return 8;
}

export function AgentAccordion({ agents, sessions, projectId }: AgentAccordionProps) {
  const router = useRouter();
  const [openAgents, setOpenAgents] = useState<string[]>([]);

  // Grouper les sessions par agent
  const agentsWithSessions: AgentWithSessions[] = agents.map((agent) => ({
    ...agent,
    sessions: sessions.filter((s) => s.agentSlug === agent.slug),
  }));

  // Trier les agents par priorité puis par nom
  const sortedAgents = agentsWithSessions.sort((a, b) => {
    const priorityDiff = getAgentPriority(a.slug) - getAgentPriority(b.slug);
    if (priorityDiff !== 0) return priorityDiff;
    return a.displayName.localeCompare(b.displayName);
  });

  const toggleAgent = (slug: string) => {
    setOpenAgents((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
  };

  const handleLaunchAgent = (agentSlug: string) => {
    router.push(`/projects/${projectId}/agents/${agentSlug}`);
  };

  const handleResumeSession = (sessionId: string) => {
    router.push(`/projects/${projectId}/sessions/${sessionId}`);
  };

  const getStatusBadge = (status: Session["status"]) => {
    const statusConfig = {
      active: { label: "Active", className: "bg-blue-500/20 text-blue-700 border-blue-500/30" },
      completed: { label: "Completed", className: "bg-green-500/20 text-green-700 border-green-500/30" },
      error: { label: "Error", className: "bg-red-500/20 text-red-700 border-red-500/30" },
    };
    const config = statusConfig[status] || statusConfig.completed;
    return (
      <Badge variant="outline" className={`${config.className} text-xs`}>
        {config.label}
      </Badge>
    );
  };

  if (agents.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center border-2 border-dashed rounded-lg">
        <Bot className="h-16 w-16 text-muted-foreground mb-4" />
        <h3 className="text-lg font-semibold mb-2">No agents found</h3>
        <p className="text-base text-muted-foreground max-w-sm">
          BMAD agents will appear here once installation is complete.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {sortedAgents.map((agent, index) => {
        const isOpen = openAgents.includes(agent.slug);
        const hasActiveSessions = agent.sessions.some((s) => s.status === "active");

        const IconComponent = ICON_COMPONENTS[agent.icon as keyof typeof ICON_COMPONENTS] || Bot;

        return (
          <div
            key={agent.slug}
            className="border-2 rounded-lg overflow-hidden bg-background"
          >
            {/* Agent Header */}
            <div
              className="flex items-center justify-between p-4 cursor-pointer hover:bg-muted/50 transition-colors"
              onClick={() => toggleAgent(agent.slug)}
            >
              <div className="flex items-center gap-4 flex-1">
                <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary/10 text-primary font-bold text-lg">
                  {index + 1}
                </div>
                <div className={`flex items-center justify-center w-11 h-11 rounded-lg ${agent.color} flex-shrink-0`}>
                  <IconComponent className="h-6 w-6" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <h3 className="font-bold text-lg">{agent.displayName}</h3>
                    {hasActiveSessions && (
                      <Badge className="bg-blue-500 text-white text-xs">
                        Active
                      </Badge>
                    )}
                    {agent.sessions.length > 0 && (
                      <span className="text-sm text-muted-foreground">
                        ({agent.sessions.length} session{agent.sessions.length > 1 ? "s" : ""})
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">
                    {agent.description}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Button
                  size="lg"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleLaunchAgent(agent.slug);
                  }}
                  className="font-semibold"
                >
                  <Play className="h-5 w-5 mr-2" />
                  Launch
                </Button>
                <ChevronDown
                  className={`h-6 w-6 text-muted-foreground transition-transform ${
                    isOpen ? "rotate-180" : ""
                  }`}
                />
              </div>
            </div>

            {/* Sessions List */}
            {isOpen && agent.sessions.length > 0 && (
              <div className="border-t bg-muted/20 p-4 space-y-2">
                <h4 className="font-semibold text-sm text-muted-foreground mb-3">
                  Recent Sessions
                </h4>
                {agent.sessions.map((session) => (
                  <div
                    key={session.id}
                    className="flex items-center justify-between p-3 bg-background rounded-lg border hover:border-primary/50 transition-colors"
                  >
                    <div className="flex items-center gap-3 flex-1">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-sm">
                            {new Date(session.createdAt).toLocaleString()}
                          </span>
                          {getStatusBadge(session.status)}
                        </div>
                        {session.messages && JSON.parse(session.messages as string).length > 0 && (
                          <p className="text-xs text-muted-foreground mt-1">
                            {JSON.parse(session.messages as string).length} message(s)
                          </p>
                        )}
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleResumeSession(session.id)}
                      className="font-medium"
                    >
                      Resume
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
