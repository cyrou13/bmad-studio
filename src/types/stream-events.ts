/**
 * Stream event types for Claude Code stream-json output
 * These are the classified events we emit to the UI
 */

export interface ChatEvent {
  channel: "chat";
  role: "assistant" | "user";
  content: string; // markdown text
  timestamp: number;
}

export interface LogEvent {
  channel: "logs";
  type: "tool_use" | "tool_result" | "system" | "error";
  tool?: string; // tool name
  input?: Record<string, unknown>; // tool input parameters
  content: string; // details, result, or error message
  status?: "running" | "done" | "error";
  timestamp: number;
}

export interface StatusEvent {
  channel: "status";
  status: "thinking" | "ready" | "done" | "error";
  timestamp: number;
}

export type StreamEvent = ChatEvent | LogEvent | StatusEvent;

/**
 * Raw event types from Claude Code CLI stream-json output
 * Based on Anthropic API message stream events + Claude Code system events
 */
export type RawStreamEvent =
  | MessageStartEvent
  | ContentBlockStartEvent
  | ContentBlockDeltaEvent
  | ContentBlockStopEvent
  | MessageDeltaEvent
  | MessageStopEvent
  | ErrorEvent
  | SystemEvent
  | AssistantMessageEvent;

export interface MessageStartEvent {
  type: "message_start";
  message: {
    id: string;
    type: "message";
    role: "assistant";
    content: [];
    model: string;
    stop_reason: null;
    stop_sequence: null;
    usage: {
      input_tokens: number;
      output_tokens: number;
    };
  };
}

export interface ContentBlockStartEvent {
  type: "content_block_start";
  index: number;
  content_block: {
    type: "text" | "tool_use";
    text?: string;
    id?: string;
    name?: string;
    input?: Record<string, unknown>;
  };
}

export interface ContentBlockDeltaEvent {
  type: "content_block_delta";
  index: number;
  delta:
    | {
        type: "text_delta";
        text: string;
      }
    | {
        type: "input_json_delta";
        partial_json: string;
      };
}

export interface ContentBlockStopEvent {
  type: "content_block_stop";
  index: number;
}

export interface MessageDeltaEvent {
  type: "message_delta";
  delta: {
    stop_reason: "end_turn" | "max_tokens" | "stop_sequence" | null;
    stop_sequence: string | null;
  };
  usage: {
    output_tokens: number;
  };
}

export interface MessageStopEvent {
  type: "message_stop";
}

export interface ErrorEvent {
  type: "error";
  error: {
    type: string;
    message: string;
  };
}

export interface SystemEvent {
  type: "system";
  subtype: "init" | "print" | "tool_start" | "tool_end" | "session_end";
  [key: string]: unknown; // Allow additional fields
}

export interface AssistantMessageEvent {
  type: "assistant";
  message: {
    role: "assistant";
    content: Array<{
      type: "text" | "tool_use";
      text?: string;
      id?: string;
      name?: string;
      input?: Record<string, unknown>;
    }>;
    model: string;
    id: string;
    [key: string]: unknown;
  };
  [key: string]: unknown;
}
