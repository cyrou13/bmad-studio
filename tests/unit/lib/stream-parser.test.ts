import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "fs";
import { join } from "path";
import { parseStreamLine, createStreamState } from "@/lib/claude-code/stream-parser";
import type { StreamEvent } from "@/types/stream-events";

const fixturesPath = join(process.cwd(), "tests", "fixtures", "stream-json-samples");

function loadFixture(filename: string): string {
  return readFileSync(join(fixturesPath, filename), "utf-8").trim();
}

describe("parseStreamLine", () => {
  let state: ReturnType<typeof createStreamState>;

  beforeEach(() => {
    state = createStreamState();
  });

  describe("message lifecycle", () => {
    it("parses message_start as thinking status", () => {
      const line = loadFixture("message_start.json");
      const event = parseStreamLine(line, state);

      expect(event).toMatchObject({
        channel: "status",
        status: "thinking",
      });
    });

    it("parses message_stop as ready status and resets state", () => {
      const line = loadFixture("message_stop.json");
      const event = parseStreamLine(line, state);

      expect(event).toMatchObject({
        channel: "status",
        status: "ready",
      });
    });
  });

  describe("text content", () => {
    it("accumulates text deltas and emits on content_block_stop", () => {
      // Start text block
      const startLine = loadFixture("content_block_start_text.json");
      const startEvent = parseStreamLine(startLine, state);
      expect(startEvent).toBeNull();

      // Add text delta
      const deltaLine = loadFixture("content_block_delta_text.json");
      const deltaEvent = parseStreamLine(deltaLine, state);
      expect(deltaEvent).toBeNull(); // Don't emit yet

      // Stop block - now emit
      const stopLine = loadFixture("content_block_stop.json");
      const stopEvent = parseStreamLine(stopLine, state);

      expect(stopEvent).toMatchObject({
        channel: "chat",
        role: "assistant",
        content: "Hello, I can help you with that.",
      });
    });

    it("accumulates multiple text deltas before emitting", () => {
      parseStreamLine(loadFixture("content_block_start_text.json"), state);
      parseStreamLine(loadFixture("content_block_delta_text.json"), state);

      // Add another delta
      const delta2 = '{"type":"content_block_delta","index":0,"delta":{"type":"text_delta","text":" Let me read the file."}}';
      parseStreamLine(delta2, state);

      const stopEvent = parseStreamLine(loadFixture("content_block_stop.json"), state);

      expect(stopEvent).toMatchObject({
        channel: "chat",
        role: "assistant",
        content: "Hello, I can help you with that. Let me read the file.",
      });
    });

    it("skips empty text content", () => {
      parseStreamLine(loadFixture("content_block_start_text.json"), state);
      // Don't add any text delta
      const stopEvent = parseStreamLine(loadFixture("content_block_stop.json"), state);

      expect(stopEvent).toBeNull();
    });
  });

  describe("tool use", () => {
    it("parses tool_use on content_block_start", () => {
      const line = loadFixture("content_block_start_tool.json");
      const event = parseStreamLine(line, state);

      expect(event).toMatchObject({
        channel: "logs",
        type: "tool_use",
        tool: "Read",
        status: "running",
      });
    });

    it("accumulates tool input and emits on content_block_stop", () => {
      // Start tool block
      const toolStart = '{"type":"content_block_start","index":1,"content_block":{"type":"tool_use","id":"toolu_123","name":"Read","input":{}}}';
      parseStreamLine(toolStart, state);

      // Add input JSON delta
      const inputLine = loadFixture("content_block_delta_tool.json");
      parseStreamLine(inputLine, state);

      // Stop block - emit tool result
      const stopLine = '{"type":"content_block_stop","index":1}';
      const stopEvent = parseStreamLine(stopLine, state);

      expect(stopEvent).toMatchObject({
        channel: "logs",
        type: "tool_result",
        tool: "Read",
        status: "done",
      });
      expect(stopEvent?.content).toContain("file_path");
    });
  });

  describe("error handling", () => {
    it("parses error event", () => {
      const line = loadFixture("error.json");
      const event = parseStreamLine(line, state);

      expect(event).toMatchObject({
        channel: "logs",
        type: "error",
        content: "Rate limit exceeded",
        status: "error",
      });
    });

    it("handles malformed JSON gracefully", () => {
      const line = loadFixture("malformed.json");
      const event = parseStreamLine(line, state);

      expect(event).toBeNull();
    });

    it("handles empty lines", () => {
      const event = parseStreamLine("", state);
      expect(event).toBeNull();
    });

    it("handles whitespace-only lines", () => {
      const event = parseStreamLine("   \n  ", state);
      expect(event).toBeNull();
    });

    it("handles invalid JSON structure", () => {
      const event = parseStreamLine('{"invalid": "json"', state);
      expect(event).toBeNull();
    });
  });

  describe("message_delta", () => {
    it("ignores message_delta events", () => {
      const line = loadFixture("message_delta.json");
      const event = parseStreamLine(line, state);

      expect(event).toBeNull();
    });
  });

  describe("full conversation flow", () => {
    it("processes complete message with text and tool use", () => {
      const events: (StreamEvent | null)[] = [];

      // Message starts
      events.push(parseStreamLine(loadFixture("message_start.json"), state));

      // Text content
      events.push(parseStreamLine(loadFixture("content_block_start_text.json"), state));
      events.push(parseStreamLine(loadFixture("content_block_delta_text.json"), state));
      events.push(parseStreamLine(loadFixture("content_block_stop.json"), state));

      // Tool use
      const toolStart = '{"type":"content_block_start","index":1,"content_block":{"type":"tool_use","id":"toolu_123","name":"Grep","input":{}}}';
      events.push(parseStreamLine(toolStart, state));

      const toolInput = '{"type":"content_block_delta","index":1,"delta":{"type":"input_json_delta","partial_json":"{\\"pattern\\":\\"test\\"}"}}';
      events.push(parseStreamLine(toolInput, state));

      const toolStop = '{"type":"content_block_stop","index":1}';
      events.push(parseStreamLine(toolStop, state));

      // Message ends
      events.push(parseStreamLine(loadFixture("message_delta.json"), state));
      events.push(parseStreamLine(loadFixture("message_stop.json"), state));

      // Filter out nulls
      const actualEvents = events.filter((e) => e !== null);

      expect(actualEvents).toHaveLength(5);
      expect(actualEvents[0]).toMatchObject({ channel: "status", status: "thinking" });
      expect(actualEvents[1]).toMatchObject({ channel: "chat", role: "assistant" });
      expect(actualEvents[2]).toMatchObject({ channel: "logs", type: "tool_use", tool: "Grep" });
      expect(actualEvents[3]).toMatchObject({ channel: "logs", type: "tool_result", tool: "Grep" });
      expect(actualEvents[4]).toMatchObject({ channel: "status", status: "ready" });
    });
  });

  describe("state management", () => {
    it("maintains separate state across multiple streams", () => {
      const state1 = createStreamState();
      const state2 = createStreamState();

      // Add text to state1
      parseStreamLine(loadFixture("content_block_start_text.json"), state1);
      parseStreamLine(loadFixture("content_block_delta_text.json"), state1);

      // Add different text to state2
      parseStreamLine(loadFixture("content_block_start_text.json"), state2);
      const delta2 = '{"type":"content_block_delta","index":0,"delta":{"type":"text_delta","text":"Different message"}}';
      parseStreamLine(delta2, state2);

      // Emit from both
      const event1 = parseStreamLine(loadFixture("content_block_stop.json"), state1);
      const event2 = parseStreamLine(loadFixture("content_block_stop.json"), state2);

      expect(event1?.content).toBe("Hello, I can help you with that.");
      expect(event2?.content).toBe("Different message");
    });
  });
});
