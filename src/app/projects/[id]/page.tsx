"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, RefreshCw, Download, FolderArchive } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { AgentAccordion } from "@/components/agents/agent-accordion";
import { FileTree } from "@/components/files/file-tree";
import { FileViewerModal } from "@/components/files/file-viewer-modal";
import { useToast } from "@/hooks/use-toast";
import type { Project } from "@/types/project";
import type { Agent } from "@/types/agent";
import type { Session } from "@/types/session";
import type { FileNode } from "@/types/file";

export default function ProjectDashboardPage() {
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const projectId = params.id as string;

  const [project, setProject] = useState<Project | null>(null);
  const [agents, setAgents] = useState<Agent[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [fileTree, setFileTree] = useState<FileNode[]>([]);
  const [selectedFile, setSelectedFile] = useState<FileNode | null>(null);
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

      // Fetch sessions
      const sessionsRes = await fetch(`/api/sessions?projectId=${projectId}`);
      if (sessionsRes.ok) {
        const sessionsData = await sessionsRes.json();
        setSessions(sessionsData.sessions || []);
      }

      // Fetch file tree
      const filesRes = await fetch(`/api/projects/${projectId}/files`);
      if (filesRes.ok) {
        const filesData = await filesRes.json();
        setFileTree(filesData.tree || []);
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

  const handleResumeSession = (sessionId: string) => {
    router.push(`/projects/${projectId}/sessions/${sessionId}`);
  };

  const handleFileSelect = (file: FileNode) => {
    if (file.type === "file") {
      setSelectedFile(file);
    }
  };

  const handleDownloadAll = () => {
    window.open(`/api/projects/${projectId}/files/download?zip=true`, "_blank");
  };

  if (isLoading) {
    return (
      <div className="h-full overflow-y-auto p-4 md:p-6 space-y-6">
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
    <div className="h-full overflow-y-auto p-4 md:p-6 space-y-6">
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

      {/* Two Column Layout: Agents & Files */}
      <div className="grid grid-cols-1 lg:grid-cols-[60%_40%] gap-6">
        {/* Left Column: Agents & Sessions */}
        <section>
          <h2 className="text-xl font-semibold mb-4">Workflow Agents & Sessions</h2>
          <AgentAccordion agents={agents} sessions={sessions} projectId={projectId} />
        </section>

        {/* Right Column: Files */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-xl font-semibold">Output Files</h2>
              <p className="text-sm text-muted-foreground">Generated artifacts from agent sessions</p>
            </div>
            {fileTree.length > 0 && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleDownloadAll}
              >
                <Download className="h-4 w-4 mr-2" />
                Download All
              </Button>
            )}
          </div>
          {project.status === "ready" ? (
            fileTree.length > 0 ? (
              <div className="border-2 rounded-lg p-4 bg-background sticky top-4 max-h-[600px] overflow-y-auto">
                <FileTree nodes={fileTree} onFileSelect={handleFileSelect} />
              </div>
            ) : (
              <div className="border-2 border-dashed rounded-lg p-8 text-center text-muted-foreground sticky top-4">
                <FolderArchive className="h-12 w-12 mx-auto mb-3 text-muted-foreground/50" />
                <p className="font-medium">No output files yet</p>
                <p className="text-sm mt-1">Files generated by agents will appear here</p>
              </div>
            )
          ) : (
            <div className="border-2 border-dashed rounded-lg p-8 text-center text-muted-foreground sticky top-4">
              <p>Output files will be available once the project is ready</p>
            </div>
          )}
        </section>
      </div>

      {/* File Viewer Modal */}
      {selectedFile && (
        <FileViewerModal
          file={selectedFile}
          projectId={projectId}
          onClose={() => setSelectedFile(null)}
        />
      )}
    </div>
  );
}
