"use client";

import Link from "next/link";
import {
  Bot,
  BarChart3,
  Blocks,
  Palette,
  ClipboardList,
  Code,
  ShieldCheck,
  BookOpen,
  Play
} from "lucide-react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AgentBadge } from "./agent-badge";
import type { Agent } from "@/types/agent";

const ICON_COMPONENTS = {
  Bot,
  BarChart3,
  Blocks,
  Palette,
  ClipboardList,
  Code,
  ShieldCheck,
  BookOpen,
};

interface AgentCardProps {
  agent: Agent;
  projectId: string;
}

export function AgentCard({ agent, projectId }: AgentCardProps) {
  const IconComponent = ICON_COMPONENTS[agent.icon as keyof typeof ICON_COMPONENTS] || Bot;

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader>
        <div className="flex items-start gap-3">
          <div className={`p-2 rounded-lg bg-muted ${agent.color}`}>
            <IconComponent className="h-5 w-5" />
          </div>
          <div className="flex-1 min-w-0">
            <CardTitle className="text-base">{agent.displayName}</CardTitle>
            <CardDescription className="mt-1 line-clamp-2">
              {agent.description}
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      {agent.commands.length > 0 && (
        <CardContent>
          <div className="flex flex-wrap gap-1">
            {agent.commands.slice(0, 3).map((cmd) => (
              <code
                key={cmd}
                className="text-xs px-2 py-0.5 rounded bg-muted text-muted-foreground"
              >
                {cmd}
              </code>
            ))}
            {agent.commands.length > 3 && (
              <span className="text-xs text-muted-foreground">
                +{agent.commands.length - 3} more
              </span>
            )}
          </div>
        </CardContent>
      )}
      <CardFooter className="flex items-center justify-between">
        <AgentBadge status="available" />
        <Button asChild size="sm">
          <Link href={`/projects/${projectId}/agents/${agent.slug}`}>
            <Play className="h-3.5 w-3.5 mr-1.5" />
            Launch
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
