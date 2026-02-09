# File Structure — BMAD Studio

```
bmad-studio/
├── CLAUDE.md                              # Master instructions for Claude Code
├── server.js                              # Custom Node server (Next.js + Socket.IO)
├── package.json                           # Dependencies and scripts
├── tsconfig.json                          # TypeScript configuration
├── next.config.js                         # Next.js configuration
├── tailwind.config.ts                     # Tailwind + shadcn theme
├── postcss.config.js                      # PostCSS for Tailwind
├── vitest.config.ts                       # Vitest test runner config
├── playwright.config.ts                   # Playwright E2E config
├── .eslintrc.json                         # Linting rules
├── .prettierrc                            # Code formatting rules
├── .env                                   # Local environment variables
├── .env.example                           # Template for env vars
│
├── .claude/agents/                        # Claude Code agent definitions
│   ├── architect.md                       # Orchestrator agent
│   ├── frontend-agent.md                  # React/UI specialist
│   ├── backend-agent.md                   # API/DB/process specialist
│   └── test-agent.md                      # QA/testing specialist
│
├── docs/
│   ├── architecture.md                    # System architecture and data flows
│   ├── file-structure.md                  # This file
│   ├── backlog.md                         # Ordered task backlog (sprints)
│   └── features/
│       ├── F01-project-crud.md            # Project CRUD spec
│       ├── F02-bmad-install.md            # BMAD installation spec
│       ├── F03-agent-discovery.md         # Agent discovery spec
│       ├── F04-agent-session.md           # Agent session spec (critical)
│       ├── F05-file-browser.md            # File browser spec
│       └── F06-docker-prod.md             # Docker & production spec
│
├── docker/
│   ├── Dockerfile                         # Multi-stage production build
│   └── docker-compose.yml                 # Compose for local prod deployment
│
├── prisma/
│   └── schema.prisma                      # Database schema (Project + Session)
│
├── public/
│   └── favicon.ico
│
├── src/
│   ├── app/
│   │   ├── layout.tsx                     # Root layout: sidebar + header + toast provider
│   │   ├── page.tsx                       # Home page: project list
│   │   ├── globals.css                    # Tailwind base + shadcn CSS variables
│   │   ├── projects/
│   │   │   ├── new/page.tsx               # Create project form page
│   │   │   └── [id]/
│   │   │       ├── page.tsx               # Project dashboard (agents + files + sessions)
│   │   │       └── agents/
│   │   │           └── [agentSlug]/
│   │   │               └── page.tsx       # Agent session page (chat + logs)
│   │   └── api/
│   │       ├── health/route.ts            # GET healthcheck
│   │       ├── projects/
│   │       │   ├── route.ts               # GET list, POST create
│   │       │   └── [id]/
│   │       │       ├── route.ts           # GET detail, DELETE remove
│   │       │       └── files/
│   │       │           ├── route.ts       # GET file tree
│   │       │           └── download/route.ts  # GET file or ZIP download
│   │       ├── agents/
│   │       │   └── [projectId]/route.ts   # GET available agents
│   │       └── sessions/
│   │           ├── route.ts               # POST create session
│   │           └── [id]/
│   │               ├── route.ts           # GET session, PATCH update status
│   │               └── message/route.ts   # POST send message to agent
│   │
│   ├── components/
│   │   ├── ui/                            # shadcn/ui primitives (button, dialog, input, etc.)
│   │   ├── layout/
│   │   │   ├── sidebar.tsx                # App sidebar with nav links
│   │   │   ├── header.tsx                 # Top header with breadcrumb
│   │   │   ├── mobile-nav.tsx             # Hamburger menu for mobile
│   │   │   └── breadcrumb.tsx             # Dynamic breadcrumb
│   │   ├── projects/
│   │   │   ├── project-card.tsx           # Single project card
│   │   │   ├── project-form.tsx           # Create/edit project form
│   │   │   ├── project-list.tsx           # Grid of project cards
│   │   │   ├── delete-project-dialog.tsx  # Confirmation dialog
│   │   │   └── install-progress.tsx       # BMAD installation stepper
│   │   ├── agents/
│   │   │   ├── agent-card.tsx             # Single agent card with icon
│   │   │   ├── agent-grid.tsx             # Grid of agent cards
│   │   │   ├── agent-badge.tsx            # Status badge for agent
│   │   │   └── agent-commands-list.tsx    # List of agent-specific commands
│   │   ├── session/
│   │   │   ├── chat-panel.tsx             # Scrollable chat messages
│   │   │   ├── chat-message.tsx           # Single message bubble (agent/user)
│   │   │   ├── logs-panel.tsx             # Scrollable execution logs
│   │   │   ├── log-entry.tsx              # Single log entry
│   │   │   ├── input-bar.tsx              # Message input + send button
│   │   │   ├── session-toolbar.tsx        # Stop/back/status controls
│   │   │   └── session-layout.tsx         # Split layout (desktop) / drawer (mobile)
│   │   └── files/
│   │       ├── file-tree.tsx              # Recursive file tree
│   │       ├── file-icon.tsx              # Dynamic icon by extension
│   │       ├── file-viewer.tsx            # Content renderer (md/code/json/img)
│   │       ├── file-viewer-modal.tsx      # Modal wrapper for file viewer
│   │       └── download-button.tsx        # Download file or ZIP
│   │
│   ├── lib/
│   │   ├── claude-code/
│   │   │   ├── process-manager.ts         # Spawn, kill, resume Claude Code CLI
│   │   │   ├── stream-parser.ts           # Parse stream-json → typed events
│   │   │   ├── session-store.ts           # In-memory active session tracking
│   │   │   └── agent-discovery.ts         # Scan .claude/commands/ for agents
│   │   ├── bmad/
│   │   │   ├── installer.ts              # Automate npx bmad-method/bmad-md install
│   │   │   └── config-reader.ts          # Read BMAD config after install
│   │   ├── db.ts                          # Prisma client singleton
│   │   ├── socket.ts                      # Socket.IO helper (get global io instance)
│   │   ├── validators.ts                 # Zod schemas for all API inputs
│   │   └── utils.ts                       # Shared helpers (slugify, path sanitize, etc.)
│   │
│   ├── hooks/
│   │   ├── use-socket.ts                  # Socket.IO client hook
│   │   ├── use-session.ts                 # Agent session state hook
│   │   └── use-projects.ts               # Project list fetching hook
│   │
│   └── types/
│       ├── project.ts                     # Project types and enums
│       ├── agent.ts                       # Agent types
│       ├── session.ts                     # Session and message types
│       └── stream-events.ts              # Stream event type definitions
│
├── tests/
│   ├── setup.ts                           # Test setup (jest-dom matchers)
│   ├── unit/
│   │   ├── lib/
│   │   │   ├── stream-parser.test.ts
│   │   │   ├── agent-discovery.test.ts
│   │   │   ├── installer.test.ts
│   │   │   ├── validators.test.ts
│   │   │   ├── utils.test.ts
│   │   │   └── process-manager.test.ts
│   │   └── components/
│   │       ├── project-card.test.tsx
│   │       ├── project-form.test.tsx
│   │       ├── agent-card.test.tsx
│   │       ├── chat-panel.test.tsx
│   │       ├── chat-message.test.tsx
│   │       ├── logs-panel.test.tsx
│   │       ├── file-tree.test.tsx
│   │       └── file-viewer.test.tsx
│   ├── e2e/
│   │   ├── project-crud.spec.ts
│   │   ├── bmad-install.spec.ts
│   │   ├── agent-session.spec.ts
│   │   ├── file-browser.spec.ts
│   │   └── responsive.spec.ts
│   └── fixtures/
│       ├── stream-json-samples/
│       │   ├── assistant-text.jsonl
│       │   ├── tool-use.jsonl
│       │   ├── tool-result.jsonl
│       │   ├── error.jsonl
│       │   └── full-session.jsonl
│       └── bmad-agents/
│           ├── bmad-agent-bmm-analyst.md
│           ├── bmad-agent-bmm-architect.md
│           └── bmad-agent-bmm-pm.md
```
