export type SessionStatus = "active" | "paused" | "completed";

export interface Session {
  id: string;
  projectId: string;
  agentSlug: string;
  agentName: string;
  claudeSessionId: string | null;
  status: SessionStatus;
  messages: ChatMessage[];
  createdAt: string;
  updatedAt: string;
}

export interface ChatMessage {
  id: string;
  role: "assistant" | "user";
  content: string;
  timestamp: number;
}
