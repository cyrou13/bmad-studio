# F03 — Agent Discovery

## Overview
After BMAD installation, scan the project for available agents and display them on the dashboard.

## Discovery logic (agent-discovery.ts)
1. Look in `{projectPath}/.claude/commands/` for files matching `bmad-agent-*`
2. Also check `{projectPath}/.bmad/agents/` as alternative location
3. For each file found:
   - slug: filename without extension (e.g., "bmad-agent-bmm-analyst" → "bmm-analyst")
   - Read file content to extract:
     - displayName: first heading or first line
     - description: first paragraph after heading
     - commands: lines starting with "/" (slash commands)
4. Map slug patterns to icons (see below)
5. Return sorted array of Agent objects

## Icon mapping
| slug contains | Lucide icon     | Tailwind color  |
|--------------|-----------------|-----------------|
| analyst      | BarChart3       | text-blue-500   |
| architect    | Blocks          | text-purple-500 |
| design       | Palette         | text-pink-500   |
| pm           | ClipboardList   | text-green-500  |
| dev          | Code            | text-yellow-500 |
| qa, test     | ShieldCheck     | text-orange-500 |
| doc, write   | BookOpen        | text-cyan-500   |
| default      | Bot             | text-gray-500   |

## API: GET /api/agents/[projectId]
Response: `{ agents: Agent[] }`

Each Agent:
```typescript
{
  slug: string;
  displayName: string;
  description: string;
  commands: string[];
  icon: string;       // Lucide icon name
  color: string;      // Tailwind color class
}
```

## Tests
- Unit: agent-discovery with fixture files (3 sample agents)
- Unit: icon mapping (known slugs + unknown)
- Component: AgentCard renders icon, name, description, launch button
- E2E: navigate to dashboard → verify correct number of agents with correct names
