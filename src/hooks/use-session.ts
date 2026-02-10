"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useSocket, useSocketEvent } from "./use-socket";
import type { StreamEvent, ChatEvent, LogEvent, StatusEvent } from "@/types/stream-events";

interface Message {
  role: "user" | "assistant";
  content: string;
  timestamp: number;
}

interface UseSessionOptions {
  sessionId: string;
  projectId: string;
  onError?: (error: string) => void;
}

export function useSession({ sessionId, projectId, onError }: UseSessionOptions) {
  const socket = useSocket();
  const [messages, setMessages] = useState<Message[]>([]);
  const [logs, setLogs] = useState<LogEvent[]>([]);
  const [status, setStatus] = useState<"thinking" | "ready" | "done" | "error">("ready");
  const [isSending, setIsSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const logsEndRef = useRef<HTMLDivElement>(null);

  // Join session room
  useEffect(() => {
    if (!socket) return;

    socket.emit("join:session", sessionId);
    console.log("[Session] Joined room:", `session:${sessionId}`);

    return () => {
      // Note: No leave event needed, Socket.IO handles cleanup on disconnect
    };
  }, [socket, sessionId]);

  // Load initial messages from DB
  useEffect(() => {
    if (!sessionId) return;

    console.log("[Session] Loading messages for session:", sessionId);

    fetch(`/api/sessions/${sessionId}`)
      .then((res) => {
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        return res.json();
      })
      .then((data) => {
        console.log("[Session] Loaded session data:", data);

        if (data.session?.messages) {
          console.log("[Session] Setting messages:", data.session.messages.length, "messages");
          setMessages(data.session.messages);
        } else {
          console.log("[Session] No messages found in session data");
          setMessages([]);
        }
      })
      .catch((error) => {
        console.error("[Session] Failed to load session messages:", error);
        onError?.("Failed to load session history");
      });
  }, [sessionId, onError]);

  // Handle stream events
  useSocketEvent<StreamEvent>("session:event", (event) => {
    console.log("[Session] Event:", event);

    if (event.channel === "chat") {
      const chatEvent = event as ChatEvent;
      setMessages((prev) => [
        ...prev,
        {
          role: chatEvent.role,
          content: chatEvent.content,
          timestamp: chatEvent.timestamp,
        },
      ]);
    } else if (event.channel === "logs") {
      const logEvent = event as LogEvent;
      setLogs((prev) => [...prev, logEvent]);
    } else if (event.channel === "status") {
      const statusEvent = event as StatusEvent;
      setStatus(statusEvent.status);

      if (statusEvent.status === "ready") {
        setIsSending(false);
      }
    }
  });

  // Handle session ready
  useSocketEvent("session:ready", () => {
    console.log("[Session] Ready");
    setStatus("ready");
    setIsSending(false);
  });

  // Handle session error
  useSocketEvent<{ message: string }>("session:error", (data) => {
    console.error("[Session] Error:", data.message);
    setStatus("error");
    setIsSending(false);
    onError?.(data.message);
  });

  // Handle session ended
  useSocketEvent("session:ended", () => {
    console.log("[Session] Ended");
    setStatus("done");
    setIsSending(false);
  });

  // Send message
  const sendMessage = useCallback(
    async (content: string) => {
      if (!content.trim() || isSending) return;

      setIsSending(true);
      setStatus("thinking");

      try {
        const response = await fetch(`/api/sessions/${sessionId}/message`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: content }),
        });

        if (!response.ok) {
          const error = await response.json();
          throw new Error(error.error || "Failed to send message");
        }
      } catch (error) {
        console.error("Failed to send message:", error);
        setStatus("error");
        setIsSending(false);
        onError?.(
          error instanceof Error ? error.message : "Failed to send message"
        );
      }
    },
    [sessionId, isSending, onError]
  );

  // Stop session
  const stopSession = useCallback(async () => {
    try {
      const response = await fetch(`/api/sessions/${sessionId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "stop" }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to stop session");
      }

      setStatus("done");
    } catch (error) {
      console.error("Failed to stop session:", error);
      onError?.(
        error instanceof Error ? error.message : "Failed to stop session"
      );
    }
  }, [sessionId, onError]);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    logsEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs]);

  return {
    messages,
    logs,
    status,
    isSending,
    sendMessage,
    stopSession,
    messagesEndRef,
    logsEndRef,
  };
}
