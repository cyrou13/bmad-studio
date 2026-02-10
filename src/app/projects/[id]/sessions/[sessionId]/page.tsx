"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { SessionLayout } from "@/components/session/session-layout";
import { useSession } from "@/hooks/use-session";
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";
import type { Session } from "@/types/session";

export default function SessionResumePage() {
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const projectId = params.id as string;
  const sessionId = params.sessionId as string;

  const [sessionData, setSessionData] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch session details on mount
  useEffect(() => {
    const fetchSession = async () => {
      try {
        const res = await fetch(`/api/sessions/${sessionId}`);
        if (!res.ok) {
          throw new Error("Session not found");
        }
        const data = await res.json();
        setSessionData(data.session);
      } catch (error) {
        console.error("Failed to fetch session:", error);
        toast({
          variant: "destructive",
          title: "Error",
          description: error instanceof Error ? error.message : "Failed to load session",
        });
        setTimeout(() => router.push(`/projects/${projectId}`), 2000);
      } finally {
        setIsLoading(false);
      }
    };

    fetchSession();
  }, [sessionId, projectId, router, toast]);

  const session = useSession({
    sessionId,
    projectId,
    onError: (error) => {
      toast({
        variant: "destructive",
        title: "Session Error",
        description: error,
      });
    },
  });

  if (isLoading || !sessionData) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">Loading session...</p>
        </div>
      </div>
    );
  }

  return (
    <SessionLayout
      agentName={sessionData.agentName}
      agentCommands={[]} // TODO: Fetch agent commands if needed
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
