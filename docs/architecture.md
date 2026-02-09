# Architecture — BMAD Studio

## System overview

```
┌─────────────────┐     WebSocket (Socket.IO)     ┌────────────────────────┐
│                 │ ◄───────────────────────────► │                        │
│   Browser       │    /api/socketio               │   Next.js Server       │
│   (React SPA)   │                                │   (server.js)          │
│                 │ ◄── REST ──────────────────► │                        │
└─────────────────┘    /api/*                      └────────────┬───────────┘
                                                                │
                                              ┌─────────────────┼─────────────────┐
                                              │                 │                 │
                                              ▼                 ▼                 ▼
                                       ┌───────────┐   ┌──────────────┐   ┌────────────┐
                                       │  SQLite   │   │  Filesystem  │   │ Claude Code│
                                       │  (Prisma) │   │  (workspaces)│   │    CLI     │
                                       └───────────┘   └──────────────┘   └────────────┘
```

## Data flow: Project creation
1. `POST /api/projects` → validate with Zod → insert in DB (status: "creating")
2. `mkdir workspaces/{slug}/`
3. Socket.IO emits `install:progress` events to the client
4. If BMAD selected: spawn `npx bmad-method install` → inject stdin answers automatically
5. If BMAD-MD selected: spawn `npx bmad-md install` → inject stdin answers
6. Scan for agents in `.claude/commands/bmad-agent-*`
7. Update project status → "ready"
8. Socket.IO emits `install:complete`

## Data flow: Agent session
1. `POST /api/sessions` → create session in DB
2. Spawn: `claude --session-id {uuid} -p "/{agentSlug}" --output-format stream-json --cwd {projectPath}`
3. Parse stdout line by line → classify each JSON event
4. Emit classified events via Socket.IO to the session room
5. Subsequent messages: `claude --session-id {uuid} --resume -p "{userMsg}" --output-format stream-json`
6. On stop: SIGTERM → SIGKILL fallback → update session status

## Event classification (stream-parser.ts)

| stream-json field pattern          | UI target       | Display treatment               |
|------------------------------------|-----------------|---------------------------------|
| type: "text" from assistant        | ChatPanel       | Markdown bubble (agent)         |
| type: "tool_use"                   | LogsPanel       | Tool name + params              |
| type: "tool_result"                | LogsPanel       | Result + status indicator       |
| type: "error"                      | LogsPanel       | Red error banner                |
| content_block_stop / message_stop  | SessionToolbar  | Ready for next input            |

## Database schema
See prisma/schema.prisma. Two models: Project and Session.
Session.messages stores the full chat history as serialized JSON for session replay.

## Security considerations
- No auth (local app) but architecture supports adding it later
- Zod validation on every API route
- File path sanitization: reject any path containing "..", starting with "/", or containing null bytes
- Single active Claude Code process at a time (mutex in process-manager)
- Rate limiting: max 1 spawn per 2 seconds
