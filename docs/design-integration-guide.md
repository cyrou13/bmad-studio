# Design System v2 — Integration Guide

This guide walks you through integrating the new BMAD Studio design system into the existing codebase.

---

## 🎯 Overview

**What's New**:
- Modern dark mode design system
- Workflow-first UI with visible 5-phase lifecycle
- Regulatory agent distinction (BMAD-MD)
- Gate-centric progress tracking
- High-density information architecture
- Fluid animations and micro-interactions

**What's Been Created**:
```
src/
├── styles/
│   └── design-system.css          # Core design tokens + utilities
├── components/
│   └── workflow/
│       ├── workflow-timeline.tsx  # Phase progression component
│       ├── agent-card-v2.tsx      # Agent cards (core + regulatory)
│       └── gate-checkpoint.tsx    # Gate status component
└── app/
    └── demo/
        ├── design-system/         # Component showcase
        └── project-dashboard/     # Full dashboard mockup
```

---

## 📋 Integration Checklist

### Phase 1: Setup (5 min)

1. **Import design system CSS globally**

Edit `src/app/layout.tsx`:

```tsx
import '@/styles/design-system.css';
import './globals.css'; // Keep existing globals
```

2. **Verify utility function exists**

Check that `src/lib/utils.ts` has the `cn()` helper:

```tsx
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
```

If not, add it:
```bash
npm install clsx tailwind-merge
```

3. **Add Google Fonts to layout**

Add to `<head>` in `src/app/layout.tsx`:

```tsx
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
<link
  href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&family=Fira+Code:wght@400;500&display=swap"
  rel="stylesheet"
/>
```

---

### Phase 2: Data Model Extensions (30 min)

To support the workflow UI, extend the Prisma schema:

#### 2.1 Add Workflow Fields to Project

Edit `prisma/schema.prisma`:

```prisma
model Project {
  id          String   @id @default(cuid())
  name        String
  path        String
  // ... existing fields ...

  // NEW: Workflow tracking
  currentPhase    String   @default("analysis") // analysis|planning|solutioning|sprint|release
  phaseStartedAt  DateTime @default(now())
  classification  String?  // e.g., "Class IIb SaMD"

  // Relations
  gates       Gate[]
  sessions    Session[] // Add relation to sessions
}

model Gate {
  id            String   @id @default(cuid())
  projectId     String
  project       Project  @relation(fields: [projectId], references: [id], onDelete: Cascade)

  name          String   // R1, R2, R3, R4, Final
  phase         String   // analysis, planning, solutioning, sprint, release
  status        String   @default("locked") // passed|pending|locked|blocked
  description   String?
  passedAt      DateTime?
  passedBy      String?  // User or agent name
  requirements  Json     // Array of requirement objects

  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt

  @@index([projectId])
}

model Session {
  id          String   @id @default(cuid())
  projectId   String
  project     Project  @relation(fields: [projectId], references: [id], onDelete: Cascade)

  agentName   String
  agentRole   String
  isRegulatory Boolean @default(false) // NEW: Flag BMAD-MD agents
  phase       String   // Current phase when session started
  status      String   @default("active") // active|completed|error

  // ... existing fields ...

  @@index([projectId])
}
```

Run migration:
```bash
npm run db:push
```

#### 2.2 Create Seed Data Helper

Create `src/lib/workflow/seed-gates.ts`:

```typescript
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function seedGatesForProject(projectId: string) {
  const gates = [
    {
      name: 'R1',
      phase: 'analysis',
      status: 'pending',
      description: 'Initial concept and regulatory scoping approval',
      requirements: [
        { id: '1', label: 'Product brief completed', status: 'incomplete', owner: 'Mary' },
        { id: '2', label: 'SaMD classification determined', status: 'incomplete', owner: 'Dr. Régis' },
        { id: '3', label: 'Market research complete', status: 'incomplete', owner: 'Mary' },
      ],
    },
    {
      name: 'R2',
      phase: 'planning',
      status: 'locked',
      description: 'Requirements and design planning approval',
      requirements: [
        { id: '1', label: 'PRD approved', status: 'incomplete', owner: 'Jake' },
        { id: '2', label: 'UX design completed', status: 'incomplete', owner: 'Sally' },
        { id: '3', label: 'Risk management plan', status: 'incomplete', owner: 'Dr. Hana' },
      ],
    },
    {
      name: 'R3',
      phase: 'solutioning',
      status: 'locked',
      description: 'Architecture and implementation readiness',
      requirements: [
        { id: '1', label: 'Architecture approved', status: 'incomplete', owner: 'Winston' },
        { id: '2', label: 'Safety review complete', status: 'incomplete', owner: 'Dr. Hana' },
        { id: '3', label: 'Clinical validation plan', status: 'incomplete', owner: 'Dr. Claire' },
      ],
    },
    {
      name: 'R4',
      phase: 'sprint',
      status: 'locked',
      description: 'Sprint readiness and backlog approval',
      requirements: [
        { id: '1', label: 'All epics defined', status: 'incomplete', owner: 'Bob' },
        { id: '2', label: 'First sprint planned', status: 'incomplete', owner: 'Bob' },
      ],
    },
    {
      name: 'Final',
      phase: 'release',
      status: 'locked',
      description: 'Regulatory submission readiness',
      requirements: [
        { id: '1', label: 'Clinical validation complete', status: 'incomplete', owner: 'Dr. Claire' },
        { id: '2', label: 'Design History File', status: 'incomplete', owner: 'Dr. Régis' },
        { id: '3', label: 'Submission package', status: 'incomplete', owner: 'Dr. Régis' },
      ],
    },
  ];

  for (const gate of gates) {
    await prisma.gate.create({
      data: {
        ...gate,
        projectId,
      },
    });
  }
}
```

Call this when creating new projects in `src/app/api/projects/route.ts`:

```typescript
import { seedGatesForProject } from '@/lib/workflow/seed-gates';

// In POST handler after project creation:
await seedGatesForProject(project.id);
```

---

### Phase 3: Update Project Dashboard (1 hour)

Replace `src/app/projects/[id]/page.tsx` with new design.

#### 3.1 Add Workflow Data Fetching

```typescript
// src/app/projects/[id]/page.tsx
import { prisma } from '@/lib/prisma';
import { WorkflowTimeline } from '@/components/workflow/workflow-timeline';
import { AgentCardV2 } from '@/components/workflow/agent-card-v2';
import { GateCheckpoint } from '@/components/workflow/gate-checkpoint';

export default async function ProjectPage({ params }: { params: { id: string } }) {
  const project = await prisma.project.findUnique({
    where: { id: params.id },
    include: {
      gates: {
        orderBy: { createdAt: 'asc' },
      },
      sessions: {
        where: { status: 'active' },
        orderBy: { createdAt: 'desc' },
      },
    },
  });

  if (!project) {
    return <div>Project not found</div>;
  }

  // Transform for WorkflowTimeline component
  const phases = [
    { id: 'analysis', name: 'Analysis', status: getPhaseStatus('analysis', project.currentPhase) as any, color: 'var(--phase-analysis)' },
    { id: 'planning', name: 'Planning', status: getPhaseStatus('planning', project.currentPhase) as any, color: 'var(--phase-planning)' },
    { id: 'solutioning', name: 'Solutioning', status: getPhaseStatus('solutioning', project.currentPhase) as any, color: 'var(--phase-solutioning)' },
    { id: 'sprint', name: 'Sprint', status: getPhaseStatus('sprint', project.currentPhase) as any, color: 'var(--phase-sprint)' },
    { id: 'release', name: 'Release', status: getPhaseStatus('release', project.currentPhase) as any, color: 'var(--phase-release)' },
  ];

  const gates = project.gates.map(g => ({
    id: g.id,
    name: g.name,
    status: g.status as any,
  }));

  return (
    <div className="min-h-screen bg-[var(--bg-primary)]">
      <WorkflowTimeline currentPhase={project.currentPhase} phases={phases} gates={gates} />

      {/* Rest of dashboard content */}
    </div>
  );
}

function getPhaseStatus(phase: string, currentPhase: string): 'completed' | 'active' | 'pending' {
  const phaseOrder = ['analysis', 'planning', 'solutioning', 'sprint', 'release'];
  const currentIndex = phaseOrder.indexOf(currentPhase);
  const phaseIndex = phaseOrder.indexOf(phase);

  if (phaseIndex < currentIndex) return 'completed';
  if (phaseIndex === currentIndex) return 'active';
  return 'pending';
}
```

#### 3.2 Add Agent Cards

Fetch agent metadata from your existing agent discovery system and render with the new cards:

```typescript
import { AgentCardV2 } from '@/components/workflow/agent-card-v2';

// In your component:
const agents = await getAvailableAgents(project.id);

return (
  <section>
    <h2>Available Agents</h2>
    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
      {agents.map(agent => (
        <AgentCardV2
          key={agent.name}
          name={agent.name}
          role={agent.role}
          isRegulatory={agent.isRegulatory}
          phases={agent.phases}
          roles={agent.roles}
          status={agent.status}
          onLaunch={() => handleLaunchAgent(agent)}
        />
      ))}
    </div>
  </section>
);
```

#### 3.3 Add Next Gate Display

```typescript
const nextGate = project.gates.find(g => g.status === 'pending' || g.status === 'locked');

if (nextGate) {
  return (
    <section>
      <h2>Next Checkpoint</h2>
      <GateCheckpoint
        name={nextGate.name}
        status={nextGate.status as any}
        description={nextGate.description || undefined}
        requirements={nextGate.requirements as any}
        passedAt={nextGate.passedAt || undefined}
        passedBy={nextGate.passedBy || undefined}
        onReview={() => router.push(`/projects/${project.id}/gates/${nextGate.id}`)}
      />
    </section>
  );
}
```

---

### Phase 4: Update Session Interface (2 hours)

#### 4.1 Add WorkflowTimeline to Session Layout

Edit `src/components/session/session-layout.tsx`:

```tsx
import { WorkflowTimeline } from '@/components/workflow/workflow-timeline';

export function SessionLayout({ session, project, children }) {
  return (
    <div className="h-screen flex flex-col bg-[var(--bg-primary)]">
      {/* Workflow Timeline Header */}
      <WorkflowTimeline
        currentPhase={project.currentPhase}
        phases={/* ... */}
        gates={/* ... */}
      />

      {/* Rest of session UI */}
      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar */}
        <aside className="w-[200px] bg-[var(--bg-secondary)] border-r border-[var(--border-default)] p-4">
          {/* Agent info, phase context */}
        </aside>

        {/* Chat panel */}
        <main className="flex-1 flex flex-col">
          {children}
        </main>

        {/* Logs panel */}
        <aside className="w-[300px] bg-[var(--bg-secondary)] border-l border-[var(--border-default)] p-4 overflow-y-auto">
          {/* Real-time logs */}
        </aside>
      </div>
    </div>
  );
}
```

#### 4.2 Style Existing Chat Components

Update existing chat components to use design system tokens:

```tsx
// Example: Update message bubbles
<div
  className="p-4 rounded-lg border"
  style={{
    backgroundColor: 'var(--bg-secondary)',
    borderColor: 'var(--border-default)',
    color: 'var(--text-primary)',
  }}
>
  {message.content}
</div>
```

---

### Phase 5: Add Agent Metadata (30 min)

Create agent metadata file with regulatory flags and phase mappings:

`src/lib/agents/metadata.ts`:

```typescript
export interface AgentMetadata {
  name: string;
  role: string;
  isRegulatory: boolean;
  phases: string[];
  roles: Array<{
    phase: string;
    tasks: string[];
  }>;
}

export const AGENT_METADATA: Record<string, AgentMetadata> = {
  'bmad-master': {
    name: 'BMad Master',
    role: 'Product Strategy',
    isRegulatory: false,
    phases: ['analysis'],
    roles: [
      {
        phase: 'analysis',
        tasks: ['Facilitate brainstorming', 'Define product vision', 'Stakeholder alignment'],
      },
    ],
  },
  'dr-regis': {
    name: 'Dr. Régis',
    role: 'Regulatory Affairs',
    isRegulatory: true,
    phases: ['analysis', 'planning', 'release'],
    roles: [
      {
        phase: 'analysis',
        tasks: ['Regulatory scoping', 'SaMD classification', 'Standards identification'],
      },
      {
        phase: 'planning',
        tasks: ['PRD regulatory enrichment', 'Compliance planning'],
      },
      {
        phase: 'release',
        tasks: ['Design History File', 'Submission package', 'FDA/CE submission'],
      },
    ],
  },
  // ... add all agents
};

export function getAgentMetadata(agentSlug: string): AgentMetadata | undefined {
  return AGENT_METADATA[agentSlug];
}

export function getAgentsForPhase(phase: string): AgentMetadata[] {
  return Object.values(AGENT_METADATA).filter(agent =>
    agent.phases.includes(phase)
  );
}
```

---

### Phase 6: Testing & Refinement

#### 6.1 View Demo Pages

Start dev server and visit:
- `http://localhost:3000/demo/design-system` — Component showcase
- `http://localhost:3000/demo/project-dashboard` — Full dashboard mockup

#### 6.2 Integration Testing

1. **Create a new project** → Verify gates are seeded
2. **View project dashboard** → Check WorkflowTimeline renders
3. **Launch an agent** → Verify session includes timeline
4. **Complete a gate requirement** → Check status updates

#### 6.3 Visual Regression Testing

Add Playwright visual tests:

```typescript
// tests/e2e/design-system.spec.ts
import { test, expect } from '@playwright/test';

test('workflow timeline renders correctly', async ({ page }) => {
  await page.goto('/demo/design-system');
  await expect(page.locator('.workflow-timeline')).toBeVisible();
  await page.screenshot({ path: 'tests/screenshots/workflow-timeline.png' });
});

test('regulatory agent cards have orange glow', async ({ page }) => {
  await page.goto('/demo/design-system');
  const regulatoryCard = page.locator('[data-regulatory="true"]').first();
  await expect(regulatoryCard).toHaveCSS('border-color', 'rgb(249, 115, 22)'); // --regulatory-border
});
```

---

## 🎨 Customization Guide

### Changing Theme Colors

Edit `src/styles/design-system.css`:

```css
:root {
  /* Example: Change accent color */
  --accent-primary: #10b981; /* Green instead of blue */

  /* Example: Adjust phase colors */
  --phase-sprint: #06b6d4; /* Cyan instead of amber */
}
```

### Adding New Phases

1. Update `currentPhase` enum in Prisma schema
2. Add phase color in design-system.css
3. Update phase arrays in WorkflowTimeline usage
4. Add gate for new phase

### Creating Custom Agent Cards

Extend `AgentCardV2`:

```tsx
import { AgentCardV2 } from '@/components/workflow/agent-card-v2';

export function CustomAgentCard(props) {
  return (
    <AgentCardV2
      {...props}
      className="custom-class"
    >
      {/* Add custom content */}
    </AgentCardV2>
  );
}
```

---

## 🐛 Troubleshooting

### Timeline not showing phases correctly

**Issue**: Phases appear in wrong order or status
**Fix**: Check `getPhaseStatus()` logic and ensure `currentPhase` is valid

### Regulatory agents not styled

**Issue**: Orange glow missing on BMAD-MD agents
**Fix**: Verify `isRegulatory` prop is `true` and design-system.css is imported

### Animations not working

**Issue**: No fade-in or stagger effects
**Fix**: Ensure `.animate-fadeIn` and `.stagger-*` classes are applied. Check that CSS animations are not disabled by user preferences.

### Layout breaks on mobile

**Issue**: Components overflow or overlap
**Fix**: Add responsive classes and test at multiple breakpoints. Use Chrome DevTools device emulation.

---

## 📚 Resources

- **Design System Docs**: `/docs/design-system-v2.md`
- **Component Demos**: `/demo/design-system`
- **Figma (if available)**: [Link to Figma file]
- **Storybook (future)**: Isolated component development

---

## 🚀 Next Steps

1. ✅ Review this integration guide
2. ✅ Complete Phase 1-2 (setup + data model)
3. ⏳ Implement Phase 3 (project dashboard)
4. ⏳ Implement Phase 4 (session interface)
5. ⏳ Add agent metadata (Phase 5)
6. ⏳ Test and refine (Phase 6)

---

**Questions?** Check the design system docs or open an issue in the project repo.
