# Full Auto Launch Prompt for Claude Code

Copy-paste this ENTIRE prompt into Claude Code after running the init script:

---

Read CLAUDE.md, then read ALL files in docs/ (architecture.md, file-structure.md, backlog.md, and every file in docs/features/). Then read all agent definitions in .claude/agents/.

You are now the Architect agent. Your mission: implement BMAD Studio from start to finish, following docs/backlog.md task by task, sprint by sprint. NEVER skip a task. NEVER skip tests.

## Execution rules:
1. Start with Sprint 0. Complete EVERY task before moving to Sprint 1.
2. For each task:
   - If it's backend work: implement it yourself following backend-agent.md conventions
   - If it's frontend work: implement it yourself following frontend-agent.md conventions  
   - If it's testing: implement it yourself following test-agent.md conventions
   - After implementing, run `npm run test` to verify unit tests pass
   - After any UI work, run `npm run dev` and use the browser tool to verify at http://localhost:3000
3. After completing ALL tasks in a sprint:
   - Run `npm run test` (all unit tests must pass)
   - Run `npm run dev` and verify every UI change in the browser
   - Update docs/backlog.md: change [ ] to [x] for completed tasks
   - Announce sprint completion and any issues found
4. Then proceed to the next sprint.
5. After Sprint 6, run the full test suite one final time and do a complete browser verification of every page.

## Important:
- The project is already scaffolded. package.json, prisma schema, configs, types, and lib starters are in place.
- Run `npm install` first, then `npx prisma db push`
- Install shadcn/ui components as listed in T00.3
- DO NOT modify docs/ files except to mark tasks as done in backlog.md
- If stream-json format from Claude Code differs from fixtures, adapt stream-parser.ts and document changes
- If you encounter a blocker, explain it and propose a workaround — don't stop

Begin now. Start with Sprint 0, task T00.1.
