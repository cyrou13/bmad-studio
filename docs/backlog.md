# Backlog — BMAD Studio

Implementation order is STRICT. Complete and test each sprint before moving on.

## Sprint 0 — Project Setup
- [x] T00.1: Run `npm install`
- [x] T00.2: Run `npx prisma db push` to create SQLite database
- [x] T00.3: Install shadcn/ui components: button, input, textarea, label, checkbox, select, dialog, toast, separator, dropdown-menu, card, badge, skeleton
- [x] T00.4: Create src/app/globals.css with Tailwind directives + shadcn CSS variables (light + dark mode)
- [x] T00.5: Create src/lib/db.ts (Prisma singleton)
- [x] T00.6: Create src/lib/utils.ts (cn helper, slugify, sanitizePath)
- [x] T00.7: Create src/lib/validators.ts (Zod schemas: createProject, createSession, sendMessage)
- [x] T00.8: Create src/lib/socket.ts (getIO helper that reads global.io)
- [x] T00.9: Create all type files in src/types/
- [x] T00.10: Create src/app/layout.tsx (root layout with sidebar, header, toast provider)
- [x] T00.11: Create src/components/layout/ (sidebar, header, mobile-nav, breadcrumb)
- [x] T00.12: Create src/app/page.tsx (placeholder home page)
- [x] T00.13: Run `npm run dev` and verify in Chrome: layout renders, sidebar works, mobile nav works
- [x] T00.14: Run `npm run test` — all passing (even if no tests yet, no failures)
- [x] T00.15: Commit checkpoint

## Sprint 1 — F01: Project CRUD
- [x] T01.1: Create API route GET /api/projects (list all)
- [x] T01.2: Create API route POST /api/projects (create with Zod validation)
- [x] T01.3: Create API route GET /api/projects/[id] (single project)
- [x] T01.4: Create API route DELETE /api/projects/[id] (delete + rmdir workspace)
- [x] T01.5: Create API route GET /api/health (returns { status: "ok" })
- [x] T01.6: Create ProjectCard component
- [x] T01.7: Create ProjectList component (grid + empty state)
- [x] T01.8: Create ProjectForm component (all fields, Zod client validation, realtime name uniqueness check)
- [x] T01.9: Create DeleteProjectDialog component (type project name to confirm)
- [x] T01.10: Wire up home page (/) with ProjectList
- [x] T01.11: Create /projects/new page with ProjectForm
- [x] T01.12: Write unit tests: validators.test.ts (createProject schema)
- [x] T01.13: Write unit tests: utils.test.ts (slugify, sanitizePath)
- [x] T01.14: Write component tests: project-card.test.tsx, project-form.test.tsx
- [x] T01.15: Write E2E test: project-crud.spec.ts (create → list → delete, desktop + mobile)
- [x] T01.16: Run all tests. Fix failures.
- [x] T01.17: Verify in Chrome: full CRUD flow on desktop AND mobile
- [x] T01.18: Commit checkpoint

## Sprint 2 — F02: BMAD Installation
- [x] T02.1: Create src/lib/bmad/installer.ts (spawn npx bmad-method install + stdin injection)
- [x] T02.2: Map ALL interactive questions from bmad-method install to automated responses
- [x] T02.3: Map ALL interactive questions from bmad-md install to automated responses
- [x] T02.4: Create src/lib/bmad/config-reader.ts (read installed config)
- [x] T02.5: Integrate installer into POST /api/projects (after DB insert, trigger install)
- [x] T02.6: Emit Socket.IO events for install progress: install:step, install:progress, install:complete, install:error
- [x] T02.7: Create InstallProgress component (visual stepper with status per step)
- [x] T02.8: Wire InstallProgress into project creation flow (show after form submit)
- [x] T02.9: Handle errors: timeout (120s), process crash, rollback (delete workspace dir)
- [x] T02.10: Write unit tests: installer.test.ts (mock execa, verify stdin sequence)
- [x] T02.11: Write E2E test: bmad-install.spec.ts (create project with BMAD → verify ready status)
- [x] T02.12: Run all tests. Fix failures.
- [x] T02.13: Verify in Chrome: create project → watch stepper → lands on dashboard
- [x] T02.14: Commit checkpoint

## Sprint 3 — F03: Agent Discovery
- [x] T03.1: Create src/lib/claude-code/agent-discovery.ts (scan .claude/commands/)
- [x] T03.2: Create agent icon/color mapping utility
- [x] T03.3: Create API route GET /api/agents/[projectId]
- [x] T03.4: Create AgentCard component (icon, name, description, launch button)
- [x] T03.5: Create AgentGrid component
- [x] T03.6: Create AgentBadge component
- [x] T03.7: Create project dashboard page /projects/[id]/page.tsx (agents section + files section + sessions section)
- [x] T03.8: Create test fixtures: tests/fixtures/bmad-agents/ (3 sample agent files)
- [x] T03.9: Write unit tests: agent-discovery.test.ts (with fixtures)
- [x] T03.10: Write component tests: agent-card.test.tsx
- [x] T03.11: Write E2E test: navigate to dashboard → verify agents displayed
- [x] T03.12: Run all tests. Fix failures.
- [x] T03.13: Verify in Chrome: dashboard shows agents with correct icons, responsive grid
- [x] T03.14: Commit checkpoint

## Sprint 4 — F04: Agent Session (CRITICAL — largest sprint)
- [ ] T04.1: Create src/types/stream-events.ts (full typed event definitions)
- [ ] T04.2: Create src/lib/claude-code/stream-parser.ts (parse line → classify → emit typed event)
- [ ] T04.3: Create test fixtures: tests/fixtures/stream-json-samples/ (all event types + malformed)
- [ ] T04.4: Write unit tests: stream-parser.test.ts (all event types + edge cases + malformed JSON)
- [ ] T04.5: Create src/lib/claude-code/process-manager.ts (spawnSession, sendMessage, killSession)
- [ ] T04.6: Create src/lib/claude-code/session-store.ts (track active session, enforce single session)
- [ ] T04.7: Write unit tests: process-manager.test.ts (mock execa)
- [ ] T04.8: Create API route POST /api/sessions (create + launch agent)
- [ ] T04.9: Create API route POST /api/sessions/[id]/message (send message via --resume)
- [ ] T04.10: Create API route GET /api/sessions/[id] (get session with messages)
- [ ] T04.11: Create API route PATCH /api/sessions/[id] (update status: stop/complete)
- [ ] T04.12: Wire Socket.IO: emit session events to session room (session:{id})
- [ ] T04.13: Create src/hooks/use-socket.ts (connect, join room, listen for events)
- [ ] T04.14: Create src/hooks/use-session.ts (session state, message history, send message)
- [ ] T04.15: Create ChatMessage component (agent bubble with markdown / user bubble)
- [ ] T04.16: Create ChatPanel component (scrollable list of ChatMessage, auto-scroll bottom)
- [ ] T04.17: Create LogEntry component (tool name, params, result, status icon)
- [ ] T04.18: Create LogsPanel component (scrollable list of LogEntry + agent commands list)
- [ ] T04.19: Create AgentCommandsList component (list commands specific to active agent)
- [ ] T04.20: Create InputBar component (textarea + send button + loading state)
- [ ] T04.21: Create SessionToolbar component (agent name, status badge, back button, stop button)
- [ ] T04.22: Create SessionLayout component (split view desktop 60/40, drawer mobile)
- [ ] T04.23: Create agent session page /projects/[id]/agents/[agentSlug]/page.tsx
- [ ] T04.24: Add "Past sessions" section to project dashboard with resume button
- [ ] T04.25: Implement session resume (load history from DB, use --resume flag)
- [ ] T04.26: Write component tests: chat-panel, chat-message, logs-panel, input-bar
- [ ] T04.27: Write E2E test: agent-session.spec.ts (launch → send message → verify chat + logs → stop → return to dashboard)
- [ ] T04.28: Run all tests. Fix failures.
- [ ] T04.29: Verify in Chrome DESKTOP: full session flow, markdown rendering, auto-scroll, split panel
- [ ] T04.30: Verify in Chrome MOBILE: drawer logs, input bar sticky, responsive
- [ ] T04.31: Commit checkpoint

## Sprint 5 — F05: File Browser
- [ ] T05.1: Create utility to build file tree JSON from filesystem (exclude node_modules, .git)
- [ ] T05.2: Create API route GET /api/projects/[id]/files (return tree JSON)
- [ ] T05.3: Create API route GET /api/projects/[id]/files/download?path=X (single file or ZIP)
- [ ] T05.4: Create FileIcon component (icon + color by extension)
- [ ] T05.5: Create FileTree component (recursive, collapsible folders, sorted)
- [ ] T05.6: Create FileViewer component (markdown, code, json, yaml, images, fallback)
- [ ] T05.7: Create FileViewerModal component (fullscreen on mobile, close button, download button)
- [ ] T05.8: Create DownloadButton component (single file + "Download all as ZIP")
- [ ] T05.9: Integrate file browser into project dashboard page
- [ ] T05.10: Write unit tests: file tree builder, path sanitization
- [ ] T05.11: Write component tests: file-tree.test.tsx, file-viewer.test.tsx
- [ ] T05.12: Write E2E test: file-browser.spec.ts (open file → viewer → download)
- [ ] T05.13: Run all tests. Fix failures.
- [ ] T05.14: Verify in Chrome: file tree, viewer modal, download, responsive
- [ ] T05.15: Commit checkpoint

## Sprint 6 — F06: Docker & Polish
- [ ] T06.1: Add dark mode toggle to header (uses Tailwind dark: classes)
- [ ] T06.2: Add loading skeletons to all pages (ProjectList, AgentGrid, FileTree, ChatPanel)
- [ ] T06.3: Add toast notifications for all success/error actions
- [ ] T06.4: Verify Docker build: `docker compose -f docker/docker-compose.yml build`
- [ ] T06.5: Verify Docker run: start container → healthcheck passes → create project → use agent
- [ ] T06.6: Write E2E test: responsive.spec.ts (all pages on mobile viewport)
- [ ] T06.7: Run FULL test suite (unit + E2E). Fix all failures.
- [ ] T06.8: Final Chrome verification: every page, every flow, desktop + mobile, light + dark mode
- [ ] T06.9: Write README.md with install instructions, screenshots placeholders, usage guide
- [ ] T06.10: Final commit
