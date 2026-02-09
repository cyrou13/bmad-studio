# F02 — Automated BMAD Installation

## Overview
After project creation, automatically run npx bmad-method install and/or npx bmad-md install, injecting the user's configuration choices via stdin.

## Installation sequence for bmad-method
The CLI asks interactive questions. We must detect each question by pattern matching on stdout and inject the appropriate response via stdin.write().

Expected question flow (to be validated during spike):
1. "Select modules" → send Space (select "BMad Official Modules") + Enter
2. "Custom agent" → send Enter (accept default: No)
3. "Select tools" → send navigation + Space (select "claude code") + Enter
4. "Your name" → send "{userName}\n"
5. "Dialog language" / "Language for conversations" → send "{dialogLang}\n"
6. "Output language" / "Language for outputs" → send "{outputLang}\n"
7. "File location" / "Save location" → send Enter (accept default)
8. Any remaining prompts → send Enter (accept defaults)

## Implementation: installer.ts

```typescript
interface InstallConfig {
  projectPath: string;
  userName: string;
  dialogLang: "en" | "fr";
  outputLang: "en" | "fr";
  hasBmad: boolean;
  hasBmadMd: boolean;
  onProgress: (step: string, status: "pending" | "running" | "done" | "error") => void;
}

// Use execa to spawn process
// Listen on stdout for question patterns
// Write responses to stdin with appropriate delays (100-500ms)
// Emit progress events via callback
// Timeout: 120 seconds per installation
// On error: throw with details for rollback
```

## Socket.IO events
- `install:step` → { projectId, step: string, status: string }
- `install:complete` → { projectId }
- `install:error` → { projectId, error: string }

## UI: InstallProgress component
Visual stepper showing:
1. ✅ Creating workspace directory
2. 🔄 Installing BMAD Method... (if selected)
3. 🔄 Installing BMAD-MD... (if selected)
4. 🔄 Discovering agents...
5. ✅ Project ready!

Each step has: pending (gray), running (blue spinner), done (green check), error (red X)

## Error handling
- Timeout (120s): kill process, show error, offer retry
- Process exit code != 0: show stderr output, offer retry
- Retry: delete workspace dir, start from scratch
- Full failure: update project status to "error"

## Tests
- Unit: installer.ts with mocked execa — verify correct stdin sequence
- Unit: pattern matching — feed sample stdout lines, verify detection
- E2E: create project with BMAD → verify status transitions → verify "ready"
