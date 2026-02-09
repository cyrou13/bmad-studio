"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { AgentGrid } from "@/components/agents/agent-grid";
import { useToast } from "@/hooks/use-toast";
import type { Project } from "@/types/project";
import type { Agent } from "@/types/agent";

export default function ProjectDashboardPage() {
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const projectId = params.id as string;

  const [project, setProject] = useState<Project | null>(null);
  const [agents, setAgents] = useState<Agent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    fetchProjectData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projectId]);

  const fetchProjectData = async () => {
    try {
      // Fetch project details
      const projectRes = await fetch(`/api/projects/${projectId}`);
      if (!projectRes.ok) {
        throw new Error("Project not found");
      }
      const projectData = await projectRes.json();
      setProject(projectData.project);

      // Fetch agents
      const agentsRes = await fetch(`/api/agents/${projectId}`);
      if (agentsRes.ok) {
        const agentsData = await agentsRes.json();
        setAgents(agentsData.agents || []);
      }
    } catch (error) {
      console.error("Failed to fetch project data:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to load project. Redirecting...",
      });
      setTimeout(() => router.push("/"), 2000);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    fetchProjectData();
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <div className="space-y-4">
          <Skeleton className="h-6 w-32" />
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Skeleton className="h-48" />
            <Skeleton className="h-48" />
            <Skeleton className="h-48" />
          </div>
        </div>
      </div>
    );
  }

  if (!project) {
    return null;
  }

  const statusColors = {
    creating: "bg-yellow-500",
    ready: "bg-green-500",
    error: "bg-red-500",
  };

  const statusLabels = {
    creating: "Setting up...",
    ready: "Ready",
    error: "Error",
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-4 mb-2">
            <Button variant="ghost" size="icon" onClick={() => router.push("/")}>
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
              <h1 className="text-3xl font-bold">{project.name}</h1>
              <p className="text-muted-foreground mt-1">{project.description}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 ml-14">
            <div className="flex items-center gap-2">
              <span className={`h-2 w-2 rounded-full ${statusColors[project.status]}`} />
              <span className="text-sm text-muted-foreground">
                {statusLabels[project.status]}
              </span>
            </div>
            {project.hasBmad && (
              <span className="text-xs px-2 py-0.5 rounded bg-muted">BMAD</span>
            )}
            {project.hasBmadMd && (
              <span className="text-xs px-2 py-0.5 rounded bg-muted">BMAD-MD</span>
            )}
            <span className="text-xs px-2 py-0.5 rounded bg-muted">
              {project.dialogLang.toUpperCase()}
            </span>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={handleRefresh}
          disabled={isRefreshing}
        >
          <RefreshCw className={`h-4 w-4 mr-2 ${isRefreshing ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

      {/* Agents Section */}
      <section>
        <h2 className="text-xl font-semibold mb-4">Available Agents</h2>
        <AgentGrid agents={agents} projectId={projectId} />
      </section>

      {/* Sessions Section - Placeholder */}
      <section>
        <h2 className="text-xl font-semibold mb-4">Recent Sessions</h2>
        <div className="border-2 border-dashed rounded-lg p-8 text-center text-muted-foreground">
          <p>No active sessions</p>
          <p className="text-sm mt-1">Launch an agent to start a new session</p>
        </div>
      </section>

      {/* Files Section - Placeholder for Sprint 5 */}
      {project.status === "ready" && (
        <section>
          <h2 className="text-xl font-semibold mb-4">Project Files</h2>
          <div className="border-2 border-dashed rounded-lg p-8 text-center text-muted-foreground">
            <p>File browser will be available in Sprint 5</p>
          </div>
        </section>
      )}
    </div>
  );
}
