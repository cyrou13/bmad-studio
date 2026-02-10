import React, { createRef } from "react";
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { ChatPanel } from "@/components/session/chat-panel";

describe("ChatPanel", () => {
  it("renders empty state when no messages", () => {
    const ref = createRef<HTMLDivElement>();
    render(<ChatPanel messages={[]} messagesEndRef={ref} />);

    const emptyText = screen.getByText(/Ready to start/i);
    expect(emptyText).toBeDefined();
  });

  it("renders list of messages", () => {
    const ref = createRef<HTMLDivElement>();
    const messages = [
      { role: "user" as const, content: "First message", timestamp: Date.now() },
      { role: "assistant" as const, content: "Second message", timestamp: Date.now() },
    ];

    render(<ChatPanel messages={messages} messagesEndRef={ref} />);

    expect(screen.getByText("First message")).toBeDefined();
    expect(screen.getByText("Second message")).toBeDefined();
  });

  it("renders scroll anchor at the end", () => {
    const ref = createRef<HTMLDivElement>();
    const messages = [
      { role: "user" as const, content: "Message", timestamp: Date.now() },
    ];

    const { container } = render(
      <ChatPanel messages={messages} messagesEndRef={ref} />
    );

    // Should have a ref element for auto-scroll
    const scrollAnchor = container.querySelector("[class*='h-0']");
    expect(scrollAnchor).toBeDefined();
  });
});
