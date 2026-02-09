# F06 — Docker & Production Polish

## Docker
- Multi-stage Dockerfile (deps → build → run)
- Claude Code CLI installed in runner stage
- Volumes: workspaces (project data), sqlite-data (database)
- Healthcheck: GET /api/health
- Environment variables: ANTHROPIC_API_KEY, WORKSPACE_ROOT, DATABASE_URL, PORT

## Polish checklist
- [ ] Dark mode: toggle in header, persisted in cookie, Tailwind dark: classes
- [ ] Loading skeletons: every page that fetches data
- [ ] Toast notifications: every create/delete/error action
- [ ] Error boundaries: graceful error pages
- [ ] Empty states: every list view
- [ ] Responsive: every page tested at 375px and 1280px
- [ ] Accessibility: semantic HTML, ARIA labels, keyboard navigation

## README.md
- Project description
- Prerequisites (Node 20+, Docker)
- Quick start (local dev)
- Docker deployment
- Environment variables
- Architecture overview (link to docs/)
- Screenshots (placeholder paths)
