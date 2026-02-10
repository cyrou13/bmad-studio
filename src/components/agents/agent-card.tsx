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
  Play,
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
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AgentBadge } from "./agent-badge";
import type { Agent } from "@/types/agent";
import { cn } from "@/lib/utils";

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

interface AgentCardProps {
  agent: Agent;
  projectId: string;
}

export function AgentCard({ agent, projectId }: AgentCardProps) {
  const IconComponent = ICON_COMPONENTS[agent.icon as keyof typeof ICON_COMPONENTS] || Bot;

  // Detect regulatory agents (BMAD-MD)
  const REGULATORY_AGENTS = ['dr-regis', 'dr-hana', 'dr-claire', 'quentin', 'securemax'];
  const isRegulatory = agent.isRegulatory || REGULATORY_AGENTS.includes(agent.slug);

  const phaseColors: Record<string, string> = {
    analysis: 'var(--phase-analysis)',
    planning: 'var(--phase-planning)',
    solutioning: 'var(--phase-solutioning)',
    sprint: 'var(--phase-sprint)',
    release: 'var(--phase-release)',
  };

  return (
    <Card
      className={cn(
        "group hover:shadow-md transition-all duration-150 ease-out relative overflow-hidden hover:-translate-y-[2px]",
        isRegulatory && "border-[var(--regulatory-border)]",
        !isRegulatory && "border-[var(--core-border)]"
      )}
      style={isRegulatory ? {
        boxShadow: '0 0 0 1px var(--regulatory-border), 0 4px 12px rgba(244,63,94,0.2)'
      } : {
        boxShadow: '0 0 0 1px var(--core-border), 0 4px 12px rgba(59,130,246,0.1)'
      }}
    >
      {/* Regulatory accent line */}
      {isRegulatory && (
        <div
          className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-[var(--regulatory-primary)] to-transparent opacity-70"
          style={{ boxShadow: '0 0 8px var(--regulatory-primary)' }}
        />
      )}

      <CardHeader>
        <div className="flex items-start gap-3">
          <div className={`p-2 rounded-lg bg-muted ${agent.color}`}>
            <IconComponent className="h-5 w-5" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <CardTitle className="text-base text-display">{agent.displayName}</CardTitle>
              {isRegulatory && (
                <Badge
                  className="text-[10px] px-1.5 py-0.5 font-mono uppercase tracking-wide"
                  style={{
                    backgroundColor: 'var(--regulatory-bg)',
                    color: 'var(--regulatory-primary)',
                    borderColor: 'var(--regulatory-border)',
                  }}
                >
                  ⚖️ BMAD-MD
                </Badge>
              )}
            </div>
            <CardDescription className="mt-1 line-clamp-2">
              {agent.description}
            </CardDescription>
            {/* Phase tags */}
            {agent.phases && agent.phases.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-2">
                {agent.phases.slice(0, 3).map((phase) => (
                  <span
                    key={phase}
                    className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium border"
                    style={{
                      color: phaseColors[phase],
                      borderColor: `${phaseColors[phase]}40`,
                      backgroundColor: `${phaseColors[phase]}10`,
                    }}
                  >
                    {phase}
                  </span>
                ))}
                {agent.phases.length > 3 && (
                  <span className="text-[10px] text-muted-foreground">
                    +{agent.phases.length - 3}
                  </span>
                )}
              </div>
            )}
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
        <Button
          asChild
          size="sm"
          className={cn(
            isRegulatory && "bg-[var(--regulatory-primary)] hover:bg-[#ea580c] border-[var(--regulatory-primary)]"
          )}
        >
          <Link href={`/projects/${projectId}/agents/${agent.slug}`}>
            <Play className="h-3.5 w-3.5 mr-1.5" />
            Launch
          </Link>
        </Button>
      </CardFooter>

      {/* Hover glow */}
      <div
        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
        style={{
          background: isRegulatory
            ? 'radial-gradient(circle at 50% 0%, var(--regulatory-glow) 0%, transparent 70%)'
            : 'radial-gradient(circle at 50% 0%, var(--core-glow) 0%, transparent 70%)',
        }}
      />
    </Card>
  );
}
