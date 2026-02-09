# F04 — Agent Session (CRITICAL FEATURE)

## Overview
Launch a Claude Code agent, stream its output in real-time, classify events into chat messages vs execution logs, and display in a split-panel UI.

## Claude Code CLI usage

### First message (launch agent):
```bash
claude --session-id {uuid} \
  -p "/{agentSlug}" \
  --output-format stream-json \
  --cwd {projectPath}
```

### Subsequent messages (resume):
```bash
claude --session-id {uuid} \
  --resume \
  -p "{userMessage}" \
  --output-format stream-json \
  --cwd {projectPath}
```

## stream-parser.ts

Each line of stdout is a JSON object. Parse and classify:

```typescript
type ChatEvent = {
  channel: "chat";
  role: "assistant";
  content: string;        // markdown text
  timestamp: number;
};

type LogEvent = {
  channel: "logs";
  type: "tool_use" | "tool_result" | "system" | "error";
  tool?: string;          // tool name
  content: string;        // details
  status?: "running" | "done" | "error";
  timestamp: number;
};

type StatusEvent = {
  channel: "status";
  status: "thinking" | "ready" | "done" | "error";
  timestamp: number;
};

type StreamEvent = ChatEvent | LogEvent | StatusEvent;
```

Classification rules (adapt based on actual stream-json format):
- If event contains assistant text content → ChatEvent
- If event is tool_use → LogEvent (type: "tool_use", status: "running")
- If event is tool_result → LogEvent (type: "tool_result", status: "done")
- If event is error → LogEvent (type: "error")
- If event is message_start/message_stop → StatusEvent

## process-manager.ts

```typescript
interface SessionProcess {
  sessionId: string;
  process: ExecaChildProcess;
  kill: () => Promise<void>;
}

// Singleton: only one active session at a time
// spawnSession(sessionId, agentSlug, projectPath) → SessionProcess
// sendMessage(sessionId, message) → spawn new process with --resume
// killSession(sessionId) → SIGTERM, wait 5s, SIGKILL
```

## Socket.IO events (server → client)
- `session:event` → StreamEvent (chat, log, or status)
- `session:ready` → agent is ready for input
- `session:error` → process error
- `session:ended` → session completed

## UI Layout

### Desktop (≥768px): Side-by-side
- Left 60%: ChatPanel (messages + auto-scroll)
- Right 40%: LogsPanel (logs + agent commands)
- Bottom: InputBar (full width)
- Top: SessionToolbar

### Mobile (<768px): Stacked with drawer
- Full width: ChatPanel
- Bottom drawer (swipeable): LogsPanel
- Floating button: toggle logs drawer
- Bottom sticky: InputBar
- Top: SessionToolbar (compact)

## Session persistence
- Every ChatEvent and user message is appended to Session.messages in DB
- On resume: load messages from DB, display in ChatPanel, then continue with --resume
- Past sessions shown on dashboard with "Resume" button

## Tests
- Unit: stream-parser — feed every event type, verify classification
- Unit: stream-parser — malformed JSON line → graceful skip
- Unit: process-manager — mock execa, verify spawn args, kill sequence
- Component: ChatMessage — agent bubble (markdown rendered), user bubble
- Component: ChatPanel — multiple messages, auto-scroll
- Component: LogEntry — tool use running, tool result done, error
- Component: LogsPanel — multiple entries
- Component: InputBar — type message, submit, loading disabled state
- E2E: launch agent → see initial message in chat → send reply → see response → see logs → stop
- E2E mobile: same flow with drawer interaction
