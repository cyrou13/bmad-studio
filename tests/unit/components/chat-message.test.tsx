import React from "react";
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { ChatMessage } from "@/components/session/chat-message";

describe("ChatMessage", () => {
  it("renders user message with correct styling", () => {
    render(
      <ChatMessage
        role="user"
        content="Hello, agent!"
        timestamp={Date.now()}
      />
    );

    const message = screen.getByText("Hello, agent!");
    expect(message).toBeDefined();

    // User messages should have bg-muted/50 background
    const container = screen.getByTestId("chat-message");
    expect(container.className).toContain("bg-muted/50");
  });

  it("renders assistant message with markdown", () => {
    const markdown = "**Bold text** and `code`";
    render(
      <ChatMessage
        role="assistant"
        content={markdown}
        timestamp={Date.now()}
      />
    );

    // Should render markdown
    const bold = screen.getByText("Bold text");
    expect(bold.tagName).toBe("STRONG");
  });

  it("renders timestamp correctly", () => {
    const timestamp = Date.now();
    render(
      <ChatMessage
        role="user"
        content="Test"
        timestamp={timestamp}
      />
    );

    // Time should be displayed (check for time element existence)
    const timeElement = screen.getByText(/\d{1,2}:\d{2}/);
    expect(timeElement).toBeDefined();
  });

  it("distinguishes between user and assistant visually", () => {
    const { container: userContainer } = render(
      <ChatMessage role="user" content="User msg" timestamp={Date.now()} />
    );

    const { container: assistantContainer } = render(
      <ChatMessage role="assistant" content="Assistant msg" timestamp={Date.now()} />
    );

    const userBubble = userContainer.querySelector("div");
    const assistantBubble = assistantContainer.querySelector("div");

    // Different alignment
    expect(userBubble?.className).not.toBe(assistantBubble?.className);
  });
});
