"use client";

import { useEffect, useState, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { SessionLayout } from "@/components/session/session-layout";
import { useSession } from "@/hooks/use-session";
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";
import type { Agent } from "@/types/agent";

function ActiveSession({
  sessionId,
  projectId,
  agent,
  onError,
}: {
  sessionId: string;
  projectId: string;
  agent: Agent;
  onError: (error: string) => void;
}) {
  const session = useSession({
    sessionId,
    projectId,
    onError,
  });

  // Note: Auto-stop on unmount is disabled due to React StrictMode issues in development
  // Sessions will be cleaned up by the stale session detection in the API
  // Users can manually stop sessions using the Stop button

  return (
    <SessionLayout
      agentName={agent.displayName}
      agentCommands={agent.commands}
      projectId={projectId}
      status={session.status}
      messages={session.messages}
      logs={session.logs}
      isSending={session.isSending}
      onSendMessage={session.sendMessage}
      onStop={session.stopSession}
      messagesEndRef={session.messagesEndRef}
      logsEndRef={session.logsEndRef}
    />
  );
}

export default function AgentSessionPage() {
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const projectId = params.id as string;
  const agentSlug = params.agentSlug as string;

  const [sessionId, setSessionId] = useState<string | null>(null);
  const [agent, setAgent] = useState<Agent | null>(null);
  const [isCreatingSession, setIsCreatingSession] = useState(true);
  const sessionCreatedRef = useRef(false);

  // Create session on mount
  useEffect(() => {
    // Prevent double execution in React StrictMode
    if (sessionCreatedRef.current) return;
    sessionCreatedRef.current = true;

    const createSession = async () => {
      try {
        // Fetch agent details
        const agentsRes = await fetch(`/api/agents/${projectId}`);
        if (!agentsRes.ok) {
          throw new Error("Failed to fetch agents");
        }
        const agentsData = await agentsRes.json();
        const foundAgent = agentsData.agents.find((a: Agent) => a.slug === agentSlug);
        if (!foundAgent) {
          throw new Error("Agent not found");
        }
        setAgent(foundAgent);

        // Create session
        const sessionRes = await fetch("/api/sessions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            projectId,
            agentSlug,
          }),
        });

        if (!sessionRes.ok) {
          const error = await sessionRes.json();
          throw new Error(error.error || "Failed to create session");
        }

        const sessionData = await sessionRes.json();
        setSessionId(sessionData.session.id);
      } catch (error) {
        console.error("Failed to create session:", error);
        toast({
          variant: "destructive",
          title: "Error",
          description: error instanceof Error ? error.message : "Failed to start session",
        });
        setTimeout(() => router.push(`/projects/${projectId}`), 2000);
      } finally {
        setIsCreatingSession(false);
      }
    };

    createSession();
  }, [projectId, agentSlug, router, toast]);

  const handleError = (error: string) => {
    toast({
      variant: "destructive",
      title: "Session Error",
      description: error,
    });
  };

  if (isCreatingSession || !sessionId || !agent) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">Starting session...</p>
        </div>
      </div>
    );
  }

  return (
    <ActiveSession
      sessionId={sessionId}
      projectId={projectId}
      agent={agent}
      onError={handleError}
    />
  );
}
