export interface ChatEvent {
  channel: "chat";
  role: "assistant";
  content: string;
  timestamp: number;
}

export interface LogEvent {
  channel: "logs";
  type: "tool_use" | "tool_result" | "system" | "error";
  tool?: string;
  input?: Record<string, unknown>;
  content: string;
  status?: "running" | "done" | "error";
  timestamp: number;
}

export interface StatusEvent {
  channel: "status";
  status: "thinking" | "ready" | "done" | "error";
  timestamp: number;
}

export type StreamEvent = ChatEvent | LogEvent | StatusEvent;
