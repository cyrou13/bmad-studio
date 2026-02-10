"use client";

import { useState } from "react";
import { ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SessionToolbar } from "./session-toolbar";
import { ChatPanel } from "./chat-panel";
import { LogsPanel } from "./logs-panel";
import { InputBar } from "./input-bar";

interface Message {
  role: "user" | "assistant";
  content: string;
  timestamp: number;
}

interface LogEvent {
  channel: "logs";
  type: "tool_use" | "tool_result" | "system" | "error";
  tool?: string;
  input?: Record<string, unknown>;
  content: string;
  status?: "running" | "done" | "error";
  timestamp: number;
}

interface SessionLayoutProps {
  agentName: string;
  agentCommands: string[];
  projectId: string;
  status: "thinking" | "ready" | "done" | "error";
  messages: Message[];
  logs: LogEvent[];
  isSending: boolean;
  onSendMessage: (message: string) => void;
  onStop: () => void;
  messagesEndRef?: React.RefObject<HTMLDivElement>;
  logsEndRef?: React.RefObject<HTMLDivElement>;
}

export function SessionLayout({
  agentName,
  agentCommands,
  projectId,
  status,
  messages,
  logs,
  isSending,
  onSendMessage,
  onStop,
  messagesEndRef,
  logsEndRef,
}: SessionLayoutProps) {
  const [showLogsMobile, setShowLogsMobile] = useState(false);

  return (
    <div className="flex flex-col h-full w-full bg-background">
      {/* Toolbar */}
      <div className="flex-shrink-0">
        <SessionToolbar
          agentName={agentName}
          status={status}
          projectId={projectId}
          onStop={onStop}
        />
      </div>

      {/* Desktop: Side-by-side layout */}
      <div className="hidden md:flex flex-1 overflow-hidden min-h-0">
        {/* Chat (60%) */}
        <div className="flex flex-col flex-[60] border-r min-h-0">
          <div className="flex-1 overflow-y-auto min-h-0">
            <ChatPanel messages={messages} messagesEndRef={messagesEndRef} />
          </div>
          <div className="flex-shrink-0">
            <InputBar
              onSend={onSendMessage}
              disabled={status === "done" || status === "error"}
              isLoading={isSending}
            />
          </div>
        </div>

        {/* Logs (40%) */}
        <div className="flex-[40] bg-muted/20 min-h-0">
          <LogsPanel
            logs={logs}
            agentName={agentName}
            agentCommands={agentCommands}
            logsEndRef={logsEndRef}
          />
        </div>
      </div>

      {/* Mobile: Stacked with drawer */}
      <div className="md:hidden flex flex-col flex-1 relative min-h-0">
        {/* Chat (full width) */}
        <div className="flex-1 overflow-y-auto min-h-0">
          <ChatPanel messages={messages} messagesEndRef={messagesEndRef} />
        </div>

        {/* Input bar */}
        <div className="flex-shrink-0">
          <InputBar
            onSend={onSendMessage}
            disabled={status === "done" || status === "error"}
            isLoading={isSending}
          />
        </div>

        {/* Logs drawer */}
        <div
          className={`absolute bottom-0 left-0 right-0 bg-background border-t-2 shadow-lg transition-transform duration-300 ${
            showLogsMobile ? "translate-y-0" : "translate-y-full"
          }`}
          style={{ height: "50vh" }}
        >
          <Button
            variant="ghost"
            size="sm"
            className="absolute -top-10 right-4 shadow-md border"
            onClick={() => setShowLogsMobile(!showLogsMobile)}
          >
            <ChevronUp
              className={`h-4 w-4 transition-transform ${
                showLogsMobile ? "rotate-180" : ""
              }`}
            />
            {showLogsMobile ? "Hide" : "Show"} Logs
          </Button>
          <LogsPanel
            logs={logs}
            agentName={agentName}
            agentCommands={agentCommands}
            logsEndRef={logsEndRef}
          />
        </div>
      </div>
    </div>
  );
}
