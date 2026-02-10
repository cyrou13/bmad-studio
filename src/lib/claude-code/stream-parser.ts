import type {
  RawStreamEvent,
  StreamEvent,
  ChatEvent,
  LogEvent,
  StatusEvent,
} from "@/types/stream-events";

/**
 * State tracker for building complete messages from deltas
 */
class StreamState {
  private textBuffer = "";
  private currentTool: { name: string; input: string } | null = null;
  private contentBlocks: Map<number, { type: string; data: unknown }> = new Map();

  appendText(text: string): string {
    this.textBuffer += text;
    return this.textBuffer;
  }

  getText(): string {
    return this.textBuffer;
  }

  clearText(): void {
    this.textBuffer = "";
  }

  setCurrentTool(name: string): void {
    this.currentTool = { name, input: "" };
  }

  appendToolInput(json: string): void {
    if (this.currentTool) {
      this.currentTool.input += json;
    }
  }

  getCurrentTool(): { name: string; input: string } | null {
    return this.currentTool;
  }

  clearCurrentTool(): void {
    this.currentTool = null;
  }

  setContentBlock(index: number, type: string, data: unknown): void {
    this.contentBlocks.set(index, { type, data });
  }

  getContentBlock(index: number): { type: string; data: unknown } | undefined {
    return this.contentBlocks.get(index);
  }

  reset(): void {
    this.textBuffer = "";
    this.currentTool = null;
    this.contentBlocks.clear();
  }
}

/**
 * Parse a single line of stream-json output and classify into UI events
 */
export function parseStreamLine(line: string, state: StreamState): StreamEvent | null {
  // Skip empty lines
  if (!line.trim()) {
    return null;
  }

  // Parse JSON
  let rawEvent: RawStreamEvent;
  try {
    rawEvent = JSON.parse(line) as RawStreamEvent;
  } catch {
    // Malformed JSON - skip gracefully
    return null;
  }

  const timestamp = Date.now();

  // Classify event
  switch (rawEvent.type) {
    case "message_start":
      return {
        channel: "status",
        status: "thinking",
        timestamp,
      } as StatusEvent;

    case "content_block_start": {
      const block = rawEvent.content_block;
      state.setContentBlock(rawEvent.index, block.type, block);

      if (block.type === "tool_use" && block.name) {
        state.setCurrentTool(block.name);
        return {
          channel: "logs",
          type: "tool_use",
          tool: block.name,
          input: block.input || {},
          content: `Using tool: ${block.name}`,
          status: "running",
          timestamp,
        } as LogEvent;
      }
      return null;
    }

    case "content_block_delta": {
      const { delta } = rawEvent;

      if (delta.type === "text_delta") {
        // Accumulate text for chat
        state.appendText(delta.text);
        // Don't emit yet - wait for content_block_stop
        return null;
      }

      if (delta.type === "input_json_delta") {
        // Accumulate tool input JSON
        state.appendToolInput(delta.partial_json);
        return null;
      }

      return null;
    }

    case "content_block_stop": {
      const block = state.getContentBlock(rawEvent.index);

      if (block?.type === "text") {
        // Emit accumulated text as chat message
        const text = state.getText();
        state.clearText();

        if (text.trim()) {
          return {
            channel: "chat",
            role: "assistant",
            content: text,
            timestamp,
          } as ChatEvent;
        }
      }

      if (block?.type === "tool_use") {
        // Tool use completed - parse input JSON
        const tool = state.getCurrentTool();
        if (tool) {
          let parsedInput: Record<string, unknown> = {};
          try {
            parsedInput = JSON.parse(tool.input) as Record<string, unknown>;
          } catch {
            // Keep empty object if parse fails
          }

          state.clearCurrentTool();

          return {
            channel: "logs",
            type: "tool_result",
            tool: tool.name,
            content: JSON.stringify(parsedInput, null, 2),
            status: "done",
            timestamp,
          } as LogEvent;
        }
      }

      return null;
    }

    case "message_delta":
      return null; // Usage stats - ignore for now

    case "message_stop":
      state.reset();
      return {
        channel: "status",
        status: "ready",
        timestamp,
      } as StatusEvent;

    case "error":
      return {
        channel: "logs",
        type: "error",
        content: rawEvent.error.message,
        status: "error",
        timestamp,
      } as LogEvent;

    case "system": {
      const systemEvent = rawEvent as { type: "system"; subtype: string; [key: string]: unknown };

      switch (systemEvent.subtype) {
        case "init":
          // Session initialized
          return {
            channel: "logs",
            type: "system",
            content: "Session initialized",
            status: "done",
            timestamp,
          } as LogEvent;

        case "print":
          // System print output (stdout/stderr from tools)
          return {
            channel: "logs",
            type: "system",
            content: String(systemEvent.text || systemEvent.content || ""),
            status: "done",
            timestamp,
          } as LogEvent;

        case "tool_start":
          // Tool execution started
          return {
            channel: "logs",
            type: "tool_use",
            tool: String(systemEvent.tool || "unknown"),
            content: `Executing: ${systemEvent.tool}`,
            status: "running",
            timestamp,
          } as LogEvent;

        case "tool_end":
          // Tool execution completed
          return {
            channel: "logs",
            type: "tool_result",
            tool: String(systemEvent.tool || "unknown"),
            content: String(systemEvent.output || "Done"),
            status: "done",
            timestamp,
          } as LogEvent;

        default:
          // Log unknown system events for debugging
          return {
            channel: "logs",
            type: "system",
            content: `System: ${systemEvent.subtype}`,
            status: "done",
            timestamp,
          } as LogEvent;
      }
    }

    case "assistant": {
      // Full assistant message (from --continue mode)
      const assistantEvent = rawEvent as {
        type: "assistant";
        message: {
          content: Array<{
            type: string;
            text?: string;
            name?: string;
            input?: Record<string, unknown>;
          }>;
        };
      };

      // Extract text content from message
      let text = "";
      for (const block of assistantEvent.message.content) {
        if (block.type === "text" && block.text) {
          text += block.text;
        }
      }

      if (text.trim()) {
        return {
          channel: "chat",
          role: "assistant",
          content: text,
          timestamp,
        } as ChatEvent;
      }

      return null;
    }

    default:
      return null;
  }
}

/**
 * Create a new stream state instance
 */
export function createStreamState(): StreamState {
  return new StreamState();
}
