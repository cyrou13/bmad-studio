import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { InputBar } from "@/components/session/input-bar";

describe("InputBar", () => {
  it("renders textarea and send button", () => {
    const onSend = vi.fn();
    render(<InputBar onSend={onSend} isLoading={false} disabled={false} />);

    const textarea = screen.getByPlaceholderText(/Send a message to the agent/i);
    expect(textarea).toBeDefined();

    const button = screen.getByRole("button");
    expect(button).toBeDefined();
  });

  it("calls onSend when button clicked", () => {
    const onSend = vi.fn();
    render(<InputBar onSend={onSend} isLoading={false} disabled={false} />);

    const textarea = screen.getByPlaceholderText(/Send a message to the agent/i);
    const button = screen.getByRole("button");

    fireEvent.change(textarea, { target: { value: "Test message" } });
    fireEvent.click(button);

    expect(onSend).toHaveBeenCalledWith("Test message");
  });

  it("disables input when isLoading is true", () => {
    const onSend = vi.fn();
    render(<InputBar onSend={onSend} isLoading={true} disabled={false} />);

    const button = screen.getByRole("button");
    expect(button.hasAttribute("disabled")).toBe(true);
  });

  it("clears textarea after sending", () => {
    const onSend = vi.fn();
    render(<InputBar onSend={onSend} isLoading={false} disabled={false} />);

    const textarea = screen.getByPlaceholderText(/Send a message to the agent/i) as HTMLTextAreaElement;
    const button = screen.getByRole("button");

    fireEvent.change(textarea, { target: { value: "Test" } });
    fireEvent.click(button);

    expect(textarea.value).toBe("");
  });

  it("does not send empty messages", () => {
    const onSend = vi.fn();
    render(<InputBar onSend={onSend} isLoading={false} disabled={false} />);

    const button = screen.getByRole("button");
    fireEvent.click(button);

    expect(onSend).not.toHaveBeenCalled();
  });
});
