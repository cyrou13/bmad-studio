# Migration Quick Start — Design System v2.0

Guide ultra-rapide pour intégrer le nouveau design dans votre projet existant.

---

## ⚡ TL;DR — 30 Minutes

```bash
# 1. Import CSS (2 min)
# Add to src/app/layout.tsx
import '@/styles/design-system.css';

# 2. Add fonts (1 min)
# Add to <head> in layout.tsx
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&family=Fira+Code:wght@400;500&display=swap" rel="stylesheet" />

# 3. Update schema (5 min)
npm run db:push

# 4. Start using components (20 min)
import { WorkflowTimeline } from '@/components/workflow/workflow-timeline';
import { AgentCardV2 } from '@/components/workflow/agent-card-v2';
import { GateCheckpoint } from '@/components/workflow/gate-checkpoint';
```

Voilà! Vous pouvez maintenant utiliser les nouveaux composants.

---

## 📋 Checklist Rapide

### Phase 0: Setup (5 min)

- [ ] Import `design-system.css` dans layout
- [ ] Add Google Fonts à `<head>`
- [ ] Vérifier que `cn()` utility existe dans `lib/utils.ts`
- [ ] Test: Visiter `/demo/design-system`

### Phase 1: Data Model (15 min)

- [ ] Add `currentPhase` field to Project model
- [ ] Create `Gate` model
- [ ] Add `isRegulatory` to Session
- [ ] Run `npm run db:push`
- [ ] Create seed script for gates

### Phase 2: First Integration (30 min)

- [ ] Add WorkflowTimeline to project page
- [ ] Replace agent list with AgentCardV2
- [ ] Add GateCheckpoint for next gate
- [ ] Test: Create project, view dashboard

### Phase 3: Full Rollout (2-4 hours)

- [ ] Update all project views
- [ ] Update session interface
- [ ] Add agent metadata
- [ ] Mobile optimization
- [ ] E2E tests

---

## 🔥 Copy-Paste Snippets

### 1. Import Design System

**File**: `src/app/layout.tsx`

```tsx
import '@/styles/design-system.css'; // ADD THIS
import './globals.css';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        {/* ADD THESE FONTS */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&family=Fira+Code:wght@400;500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
```

### 2. Prisma Schema Extension

**File**: `prisma/schema.prisma`

```prisma
model Project {
  id             String   @id @default(cuid())
  name           String
  path           String
  // ... existing fields ...

  // ADD THESE:
  currentPhase   String   @default("analysis")
  phaseStartedAt DateTime @default(now())
  classification String?

  gates    Gate[]
  sessions Session[]
}

// ADD THIS MODEL:
model Gate {
  id          String   @id @default(cuid())
  projectId   String
  project     Project  @relation(fields: [projectId], references: [id], onDelete: Cascade)

  name        String   // R1, R2, R3, R4, Final
  phase       String   // analysis, planning, solutioning, sprint, release
  status      String   @default("locked") // passed|pending|locked|blocked
  description String?
  passedAt    DateTime?
  passedBy    String?
  requirements Json    // Array of {id, label, status, owner}

  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  @@index([projectId])
}

model Session {
  id           String   @id @default(cuid())
  projectId    String
  project      Project  @relation(fields: [projectId], references: [id], onDelete: Cascade)

  agentName    String
  agentRole    String
  isRegulatory Boolean  @default(false) // ADD THIS
  phase        String                   // ADD THIS
  status       String   @default("active")

  // ... existing fields ...
}
```

Then run:
```bash
npm run db:push
```

### 3. Seed Gates Helper

**File**: `src/lib/workflow/seed-gates.ts`

```typescript
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function seedGatesForProject(projectId: string) {
  const gates = [
    {
      name: 'R1',
      phase: 'analysis',
      status: 'pending',
      description: 'Initial concept and regulatory scoping',
      requirements: [
        { id: '1', label: 'Product brief completed', status: 'incomplete', owner: 'Mary' },
        { id: '2', label: 'SaMD classification', status: 'incomplete', owner: 'Dr. Régis' },
      ],
    },
    {
      name: 'R2',
      phase: 'planning',
      status: 'locked',
      description: 'Requirements and design planning',
      requirements: [
        { id: '1', label: 'PRD approved', status: 'incomplete', owner: 'Jake' },
        { id: '2', label: 'Risk management plan', status: 'incomplete', owner: 'Dr. Hana' },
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
      ],
    },
    {
      name: 'R4',
      phase: 'sprint',
      status: 'locked',
      description: 'Sprint readiness',
      requirements: [
        { id: '1', label: 'Backlog defined', status: 'incomplete', owner: 'Bob' },
      ],
    },
    {
      name: 'Final',
      phase: 'release',
      status: 'locked',
      description: 'Regulatory submission readiness',
      requirements: [
        { id: '1', label: 'Clinical validation', status: 'incomplete', owner: 'Dr. Claire' },
        { id: '2', label: 'Design History File', status: 'incomplete', owner: 'Dr. Régis' },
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

### 4. Agent Metadata

**File**: `src/lib/agents/metadata.ts`

```typescript
export interface AgentMetadata {
  name: string;
  role: string;
  isRegulatory: boolean;
  phases: string[];
  roles: Array<{ phase: string; tasks: string[] }>;
}

export const AGENT_METADATA: Record<string, AgentMetadata> = {
  'dr-regis': {
    name: 'Dr. Régis',
    role: 'Regulatory Affairs',
    isRegulatory: true,
    phases: ['analysis', 'planning', 'release'],
    roles: [
      { phase: 'analysis', tasks: ['Regulatory scoping', 'SaMD classification'] },
      { phase: 'planning', tasks: ['PRD regulatory enrichment'] },
      { phase: 'release', tasks: ['Design History File', 'Submission package'] },
    ],
  },
  'dr-hana': {
    name: 'Dr. Hana',
    role: 'Risk Management',
    isRegulatory: true,
    phases: ['planning', 'solutioning', 'sprint'],
    roles: [
      { phase: 'planning', tasks: ['Risk management plan', 'Initial hazard analysis'] },
      { phase: 'solutioning', tasks: ['Architecture safety review', 'FMEA'] },
      { phase: 'sprint', tasks: ['Risk updates', 'Mitigation verification'] },
    ],
  },
  'dr-claire': {
    name: 'Dr. Claire',
    role: 'Clinical Validation',
    isRegulatory: true,
    phases: ['solutioning', 'release'],
    roles: [
      { phase: 'solutioning', tasks: ['Clinical validation plan'] },
      { phase: 'release', tasks: ['Clinical validation execution'] },
    ],
  },
  'quentin': {
    name: 'Quentin',
    role: 'Quality Assurance',
    isRegulatory: true,
    phases: ['planning', 'sprint'],
    roles: [
      { phase: 'planning', tasks: ['Quality planning'] },
      { phase: 'sprint', tasks: ['Pre-gate review', 'Post-gate review'] },
    ],
  },
  'securemax': {
    name: 'SecureMax',
    role: 'Security Engineer',
    isRegulatory: true,
    phases: ['solutioning', 'sprint'],
    roles: [
      { phase: 'solutioning', tasks: ['Security architecture review', 'Threat modeling'] },
      { phase: 'sprint', tasks: ['Security testing', 'Vulnerability assessment'] },
    ],
  },
  'winston': {
    name: 'Winston',
    role: 'Solutions Architect',
    isRegulatory: false,
    phases: ['solutioning'],
    roles: [
      { phase: 'solutioning', tasks: ['System architecture', 'Technology selection'] },
    ],
  },
  // ... add other agents
};

export function getAgentMetadata(slug: string): AgentMetadata | undefined {
  return AGENT_METADATA[slug];
}
```

### 5. Basic Project Dashboard

**File**: `src/app/projects/[id]/page.tsx`

```tsx
import { prisma } from '@/lib/prisma';
import { WorkflowTimeline } from '@/components/workflow/workflow-timeline';
import { AgentCardV2 } from '@/components/workflow/agent-card-v2';
import { GateCheckpoint } from '@/components/workflow/gate-checkpoint';
import { getAgentMetadata } from '@/lib/agents/metadata';

export default async function ProjectPage({ params }: { params: { id: string } }) {
  const project = await prisma.project.findUnique({
    where: { id: params.id },
    include: {
      gates: { orderBy: { createdAt: 'asc' } },
      sessions: { where: { status: 'active' } },
    },
  });

  if (!project) return <div>Not found</div>;

  // Transform for components
  const phases = [
    { id: 'analysis', name: 'Analysis', status: getPhaseStatus('analysis', project.currentPhase), color: 'var(--phase-analysis)' },
    { id: 'planning', name: 'Planning', status: getPhaseStatus('planning', project.currentPhase), color: 'var(--phase-planning)' },
    { id: 'solutioning', name: 'Solutioning', status: getPhaseStatus('solutioning', project.currentPhase), color: 'var(--phase-solutioning)' },
    { id: 'sprint', name: 'Sprint', status: getPhaseStatus('sprint', project.currentPhase), color: 'var(--phase-sprint)' },
    { id: 'release', name: 'Release', status: getPhaseStatus('release', project.currentPhase), color: 'var(--phase-release)' },
  ];

  const gates = project.gates.map(g => ({ id: g.id, name: g.name, status: g.status as any }));
  const nextGate = project.gates.find(g => g.status === 'pending' || g.status === 'locked');

  return (
    <div className="min-h-screen bg-[var(--bg-primary)]">
      <WorkflowTimeline currentPhase={project.currentPhase} phases={phases as any} gates={gates} />

      <div className="max-w-7xl mx-auto p-8 space-y-8">
        <h1 className="font-display text-3xl font-bold text-[var(--text-primary)]">
          {project.name}
        </h1>

        {nextGate && (
          <section>
            <h2 className="font-display text-xl font-semibold text-[var(--text-primary)] mb-4">
              Next Checkpoint
            </h2>
            <GateCheckpoint
              name={nextGate.name}
              status={nextGate.status as any}
              description={nextGate.description || undefined}
              requirements={nextGate.requirements as any}
              passedAt={nextGate.passedAt || undefined}
              passedBy={nextGate.passedBy || undefined}
              onReview={() => {}}
            />
          </section>
        )}

        {/* Add agent cards, etc. */}
      </div>
    </div>
  );
}

function getPhaseStatus(phase: string, currentPhase: string): 'completed' | 'active' | 'pending' {
  const order = ['analysis', 'planning', 'solutioning', 'sprint', 'release'];
  const currentIdx = order.indexOf(currentPhase);
  const phaseIdx = order.indexOf(phase);
  if (phaseIdx < currentIdx) return 'completed';
  if (phaseIdx === currentIdx) return 'active';
  return 'pending';
}
```

---

## 🎯 Test Checklist

Après chaque étape, vérifiez:

### Setup Test
```bash
npm run dev
# Visit http://localhost:3000/demo/design-system
# ✅ All components render correctly
# ✅ Fonts load (JetBrains Mono headers, Inter body)
# ✅ Colors match design system
```

### Data Model Test
```bash
npm run db:push
# ✅ No Prisma errors
# ✅ Can create project
# ✅ Gates seed automatically
```

### Integration Test
```bash
npm run dev
# Create new project
# Visit project dashboard
# ✅ WorkflowTimeline appears
# ✅ Current phase highlighted
# ✅ Gates show correct status
# ✅ Next gate displays
```

### Agent Card Test
```bash
# Launch any agent
# ✅ Regulatory agents have orange glow
# ✅ Phase tags display correctly
# ✅ Expandable details work
# ✅ Status indicators correct
```

---

## 🐛 Common Issues

### Fonts not loading
**Solution**: Check `<link>` in layout.tsx, verify network tab shows fonts loading

### Colors not working
**Solution**: Ensure `design-system.css` imported BEFORE `globals.css`

### Components not styled
**Solution**: Check that `cn()` utility exists, verify Tailwind config includes component paths

### Timeline not showing
**Solution**: Verify `phases` and `gates` props are correct format, check browser console for errors

### Regulatory glow missing
**Solution**: Ensure `isRegulatory={true}` prop is set on AgentCardV2

---

## 🚀 Next Steps

1. ✅ Complete this quick start
2. ⏳ Read full docs:
   - `docs/design-system-v2.md`
   - `docs/design-integration-guide.md`
   - `docs/design-showcase.md`
3. ⏳ Implement remaining phases
4. ⏳ Add E2E tests
5. ⏳ Get user feedback
6. ⏳ Iterate!

---

## 📚 Resources

- **Demo Pages**: `/demo/design-system`, `/demo/project-dashboard`
- **Full Guide**: `docs/design-integration-guide.md`
- **Design Specs**: `docs/design-system-v2.md`
- **Visual Showcase**: `docs/design-showcase.md`
- **Before/After**: `docs/design-before-after.md`

---

**Questions?** Check the troubleshooting section or open an issue.

**Ready to go?** Start with Phase 0 and work your way through! 🚀
