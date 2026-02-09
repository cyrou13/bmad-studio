# BMAD Studio — Claude Code Master Instructions

## What is this project?
BMAD Studio is a local web application (dockerizable) that allows non-technical users to manage BMAD agents via Claude Code through a modern, friendly UI. Users create projects, install BMAD methods, launch conversational agents, and browse output files — all without touching a terminal.

## Stack
- **Frontend**: Next.js 14 (App Router) + React 18 + Tailwind CSS + shadcn/ui
- **Realtime**: Socket.IO via custom Node.js server (server.js)
- **Backend**: Next.js API Routes + Prisma (SQLite)
- **Process management**: execa + Claude Code CLI (stream-json mode)
- **Tests**: Vitest (unit/component) + Playwright (E2E on Chrome desktop + mobile)
- **Containerization**: Docker multi-stage

## Commands
- `npm run dev` — start dev server (port 3000)
- `npm run build` — production build
- `npm run test` — unit tests
- `npm run test:e2e` — E2E tests (requires dev server running)
- `npm run db:push` — apply Prisma schema to SQLite
- `npm run lint` — lint + format check

## Architecture
See docs/architecture.md for full system design and data flow diagrams.

## File structure
See docs/file-structure.md for the complete file tree with descriptions.

## Feature specs
Each feature has a detailed spec in docs/features/:
- F01-project-crud.md — Project list, create, delete
- F02-bmad-install.md — Automated BMAD method installation
- F03-agent-discovery.md — Scan and display available agents
- F04-agent-session.md — Interactive agent chat with split UI (CRITICAL)
- F05-file-browser.md — File tree, viewer, download
- F06-docker-prod.md — Docker packaging and production readiness

## Coding conventions
- TypeScript strict mode everywhere
- Functional React components with hooks only
- Default exports for pages, named exports for components and utils
- File naming: kebab-case. Component naming: PascalCase
- Concise variable names in tight scopes (i, j, e, el, msg, etc.)
- NO localStorage or sessionStorage — use React state or server state
- ALL user-facing text must be i18n-ready (support EN/FR)
- Validate ALL API inputs with Zod schemas from src/lib/validators.ts
- Sanitize ALL file paths to prevent path traversal attacks

## Testing rules — MANDATORY
1. Every lib/ module → unit test in tests/unit/lib/
2. Every UI component → component test in tests/unit/components/
3. Every user flow → E2E test in tests/e2e/
4. E2E tests MUST cover both desktop (1280x720) and mobile (375x667)
5. After implementing any UI, verify visually in Chrome at localhost:3000
6. Run `npm run test` after every module implementation
7. Run `npm run test:e2e` after every feature completion

## Agent delegation model
This project uses 4 Claude Code agents:
- **architect** (.claude/agents/architect.md) — orchestrates, plans, reviews
- **frontend-agent** (.claude/agents/frontend-agent.md) — React/UI
- **backend-agent** (.claude/agents/backend-agent.md) — API/DB/processes
- **test-agent** (.claude/agents/test-agent.md) — all testing + Chrome verification

## Implementation order (STRICT)
Sprint 0 → Sprint 1 → Sprint 2 → Sprint 3 → Sprint 4 → Sprint 5 → Sprint 6
See docs/backlog.md for the complete task list.
Never skip ahead. Each sprint must be fully tested before moving on.
