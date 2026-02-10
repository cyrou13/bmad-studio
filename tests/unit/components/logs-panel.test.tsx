import React, { createRef } from "react";
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { LogsPanel } from "@/components/session/logs-panel";
import type { LogEvent } from "@/types/stream-events";

describe("LogsPanel", () => {
  it("renders empty state when no logs", () => {
    const ref = createRef<HTMLDivElement>();
    render(<LogsPanel logs={[]} agentName="Test Agent" agentCommands={[]} logsEndRef={ref} />);

    const emptyText = screen.getByText(/Tool execution logs will appear here/i);
    expect(emptyText).toBeDefined();
  });

  it("renders list of log entries", () => {
    const ref = createRef<HTMLDivElement>();
    const logs: LogEvent[] = [
      {
        channel: "logs" as const,
        type: "tool_use" as const,
        tool: "Read",
        content: "Reading file.ts",
        status: "running" as const,
        timestamp: Date.now(),
      },
      {
        channel: "logs" as const,
        type: "tool_result" as const,
        tool: "Read",
        content: "File content",
        status: "done" as const,
        timestamp: Date.now(),
      },
    ];

    render(<LogsPanel logs={logs} agentName="Test Agent" agentCommands={[]} logsEndRef={ref} />);

    expect(screen.getByText(/Reading file.ts/i)).toBeDefined();
    expect(screen.getByText(/File content/i)).toBeDefined();
  });
});
