# BMAD Studio Design System v2 — Visual Showcase

Une démonstration visuelle du nouveau design system pour BMAD Studio.

---

## 🎨 Philosophie de Design

**"Clinical Precision meets Developer Ergonomics"**

Un design qui marie la rigueur du médical (clarté, traçabilité, codes couleur) avec l'efficacité des outils modernes pour développeurs (dark mode, densité d'information, interactions fluides).

### Influences
- **Linear**: Densité d'information, typographie soignée
- **Raycast**: Interactions instantanées, animations fluides
- **Warp**: Esthétique terminal moderne, monospace premium
- **Medical dashboards**: Statuts critiques, codes couleur, traçabilité

---

## 🎭 Composants Clés

### 1. WorkflowTimeline

**Le cœur du système** — Montre toujours où l'utilisateur se situe dans le cycle de développement médical.

```
┌─────────────────────────────────────────────────────────────────┐
│ ● Analysis ──● Planning ──◐ Solutioning ──○ Sprint ──○ Release │
│    R1 ✅       R2 ✅        R3 ⏳           R4 🔒     Final 🔒   │
└─────────────────────────────────────────────────────────────────┘
```

**Caractéristiques**:
- ✅ **Completed phases**: Cercle plein, couleur de phase, icône ✓
- 🔵 **Active phase**: Cercle animé avec pulsation, glow effect
- ⚪ **Pending phases**: Cercle vide, couleur désaturée
- 🚪 **Gates**: Badges R1-R5 + Final avec statut (✅ ⏳ 🔒 ⚠)
- 📊 **Progress bar**: Ligne de progression animée sous les phases

**Variantes**:
- **Full** (desktop): Horizontal avec toutes les infos
- **Compact** (sidebar): Vertical avec phase + gate status minimalistes

**Usage**:
```tsx
import { WorkflowTimeline } from '@/components/workflow/workflow-timeline';

<WorkflowTimeline
  currentPhase="solutioning"
  phases={[
    { id: 'analysis', name: 'Analysis', status: 'completed', color: 'var(--phase-analysis)' },
    { id: 'planning', name: 'Planning', status: 'completed', color: 'var(--phase-planning)' },
    { id: 'solutioning', name: 'Solutioning', status: 'active', color: 'var(--phase-solutioning)' },
    // ...
  ]}
  gates={[
    { id: 'r1', name: 'R1', status: 'passed' },
    { id: 'r2', name: 'R2', status: 'passed' },
    { id: 'r3', name: 'R3', status: 'pending' },
    // ...
  ]}
/>
```

---

### 2. AgentCard

**Distinction BMAD vs BMAD-MD** — Les agents régulateurs sont visuellement distincts.

#### Agent Core BMAD
```
┌────────────────────────────────────┐
│  [W]  Winston                      │
│       Solutions Architect   [●]    │
│       📍 solutioning               │
│                                    │
│  [Launch Agent]  [↓]              │
└────────────────────────────────────┘
```

#### Agent BMAD-MD (Regulatory)
```
┌────────────────────────────────────┐ ← Orange glow border
│ ⚖️ BMAD-MD  ─────────────────────  │ ← Accent line (glowing)
├────────────────────────────────────┤
│  [D]  Dr. Régis                    │
│       Regulatory Affairs     [●]   │
│       📍 analysis | planning |     │
│          release                   │
│                                    │
│  [Launch Agent]  [↓]              │
└────────────────────────────────────┘
```

**Différences visuelles**:
| Feature              | Core BMAD           | BMAD-MD Regulatory       |
|----------------------|---------------------|--------------------------|
| Border               | Subtle grey         | **Orange glow**          |
| Top accent           | None                | **Orange gradient line** |
| Badge                | None                | **⚖️ BMAD-MD**           |
| Hover effect         | Border brightens    | **Radial orange glow**   |
| Button color         | Blue                | **Orange**               |

**Status indicators**:
- 🟢 **Available**: Green dot, "Launch Agent" active
- 🟡 **Busy**: Amber dot, "In Session" disabled
- ⚪ **Offline**: Grey dot, button disabled

**Phase tags**:
Pastilles colorées correspondant aux phases où l'agent intervient:
```
[analysis] [planning] [release]
```

**Expandable details**:
Click ↓ pour voir les rôles détaillés par phase:
```
ANALYSIS
• Regulatory scoping
• SaMD classification
• Standards identification

PLANNING
• PRD regulatory enrichment
• Compliance planning
```

**Usage**:
```tsx
import { AgentCardV2 } from '@/components/workflow/agent-card-v2';

// Core agent
<AgentCardV2
  name="Winston"
  role="Solutions Architect"
  phases={['solutioning']}
  roles={[
    {
      phase: 'solutioning',
      tasks: ['Architecture design', 'Technology selection', 'Integration planning']
    }
  ]}
  status="available"
  onLaunch={() => launchAgent('winston')}
/>

// Regulatory agent
<AgentCardV2
  name="Dr. Régis"
  role="Regulatory Affairs"
  isRegulatory={true}
  phases={['analysis', 'planning', 'release']}
  roles={[
    {
      phase: 'analysis',
      tasks: ['Regulatory scoping', 'SaMD classification']
    },
    {
      phase: 'planning',
      tasks: ['PRD regulatory enrichment']
    },
    {
      phase: 'release',
      tasks: ['Design History File', 'Submission package']
    }
  ]}
  status="available"
  onLaunch={() => launchAgent('dr-regis')}
/>
```

---

### 3. GateCheckpoint

**Les portes régulatoires** — Checkpoints clairs avec statut et requirements.

```
┌──────────────────────────────────────────────┐
│ [Progress: ████████░░░░░░ 4/7]              │ ← Color-coded progress bar
├──────────────────────────────────────────────┤
│  [⏳]  R3 Gate          [PENDING REVIEW]     │
│        Architecture and implementation       │
│        readiness review                      │
│                                              │
│  Requirements: 4/7 (57%)                     │
│  [████████░░░░░░░░░] 57%                     │
│                                              │
│  ▼ Click to expand                           │
│                                              │
│  ✓ Architecture approved       (Winston)     │
│  ✓ Safety review complete      (Dr. Hana)   │
│  ✓ SOUP list documented        (Winston)    │
│  ○ Clinical validation plan    (Dr. Claire) │
│  ✗ Epics and stories defined   (Bob)        │
│  ✓ Risk analysis updated       (Dr. Hana)   │
│  ○ Security review complete    (SecureMax)  │
│                                              │
│  [Review Gate] ← CTA button                  │
└──────────────────────────────────────────────┘
```

**Status effects**:

| Status   | Icon | Border | Effect                  | Button      |
|----------|------|--------|-------------------------|-------------|
| Passed   | ✅   | Green  | Solid, no animation     | "View Details" |
| Pending  | ⏳   | Amber  | **Pulsing glow**        | **"Review Gate"** |
| Locked   | 🔒   | Grey   | Muted, desaturated      | Disabled    |
| Blocked  | ⚠️   | Red    | Solid red border        | "Check Requirements" |

**Progress bar**:
- Top 1px line: Visual % complete
- Updates in real-time as requirements change
- Color matches gate status

**Requirements list**:
- ✓ Complete (green)
- ○ Pending (amber)
- ✗ Incomplete (red)
- Shows owner for each requirement

**Compact variant**:
```
[⏳ R3  4/7]  ← Inline badge for timeline
```

**Usage**:
```tsx
import { GateCheckpoint } from '@/components/workflow/gate-checkpoint';

<GateCheckpoint
  name="R3 Gate"
  status="pending"
  description="Architecture and implementation readiness review"
  requirements={[
    { id: '1', label: 'Architecture approved', status: 'complete', owner: 'Winston' },
    { id: '2', label: 'Safety review complete', status: 'complete', owner: 'Dr. Hana' },
    { id: '3', label: 'Clinical validation plan', status: 'pending', owner: 'Dr. Claire' },
    { id: '4', label: 'Epics defined', status: 'incomplete', owner: 'Bob' },
  ]}
  onReview={() => router.push(`/gates/${gateId}`)}
/>
```

---

## 🎨 Palette de Couleurs

### Base (Dark Mode)
```css
Background Levels:
  #0a0a0b  ████  --bg-primary    (Canvas)
  #141416  ████  --bg-secondary  (Cards)
  #1c1c1f  ████  --bg-tertiary   (Elevated)
  #232327  ████  --bg-elevated   (Modals)

Text Hierarchy:
  #ededef  ████  --text-primary    (High contrast)
  #a1a1aa  ████  --text-secondary  (Muted)
  #6b6b70  ████  --text-tertiary   (Very muted)

Borders:
  #27272a  ────  --border-subtle   (Hairline)
  #3a3a3f  ━━━━  --border-default  (Standard)
  #52525b  ━━━━  --border-focus    (Focused)
```

### Phases (Workflow)
```css
Analysis:    #10b981  ████  Emerald  — Discovery, research
Planning:    #6366f1  ████  Indigo   — Strategy, requirements
Solutioning: #8b5cf6  ████  Violet   — Architecture, design
Sprint:      #f59e0b  ████  Amber    — Execution, development
Release:     #ef4444  ████  Red      — Validation, submission
```

### Regulatory (BMAD-MD)
```css
Primary:  #f97316  ████  Orange  — High visibility
Glow:     rgba(249, 115, 22, 0.2)  — Radial effect on hover
Border:   rgba(249, 115, 22, 0.4)  — Card border
```

### Gates
```css
Passed:   #10b981  ████  Green  — Approved
Pending:  #f59e0b  ████  Amber  — Under review
Locked:   #6b6b70  ████  Grey   — Not accessible yet
Blocked:  #ef4444  ████  Red    — Issue requires resolution
```

---

## 📐 Typographie

### Font Stack
```css
Display:  'JetBrains Mono', monospace  — Headings, labels, technical
Body:     'Inter', sans-serif          — Paragraphs, UI text
Code:     'Fira Code', monospace       — Code blocks, logs
```

### Échelle
```
12px  text-xs      Tags, metadata
14px  text-sm      Descriptions, secondary
16px  text-base    Body (default)
18px  text-lg      Emphasized body
20px  text-xl      Small headings
24px  text-2xl     Section headings
30px  text-3xl     Page headings
36px  text-4xl     Hero text
```

### Usage
```tsx
// Display (headings)
<h1 className="font-display text-3xl font-bold text-[var(--text-primary)]">
  CardioVision AI
</h1>

// Body (paragraphs)
<p className="text-base text-[var(--text-secondary)]">
  AI-powered cardiac imaging analysis platform
</p>

// Code (technical)
<code className="font-mono text-sm text-[var(--accent-primary)] bg-[var(--bg-tertiary)] px-2 py-1 rounded">
  npm run bmad:install
</code>
```

---

## 🎬 Animations

### Principe
**Animations subtiles mais fluides**. Jamais distrayantes, toujours intentionnelles.

### Page Load Choreography
```
 0ms: WorkflowTimeline fades in
50ms: Phase nodes stagger in (left → right)
100ms: Hero content slides up
150ms: Gate checkpoint slides up
200ms: Agent cards stagger in (50ms delay per card)
300ms: Activity feed slides up
```

### Interactions
- **Hover**: Border brightens, slight scale (1.02)
- **Click**: Scale down (0.98), then expand to target
- **Focus**: Blue glow ring (--accent-primary)
- **Active phase**: Continuous pulse animation
- **Pending gate**: Slow pulsing glow

### CSS Classes
```css
.animate-fadeIn       /* Opacity 0 → 1 */
.animate-slideInUp    /* Translate Y + fade */
.animate-slideInRight /* Translate X + fade */
.animate-scaleIn      /* Scale 0.95 → 1 + fade */
.animate-pulse        /* Opacity oscillation */

/* Stagger delays */
.stagger-1  /* 50ms */
.stagger-2  /* 100ms */
.stagger-3  /* 150ms */
...
```

---

## 📱 Responsive

### Desktop (1280px+)
- Timeline horizontal avec toutes les infos
- Grid 2-4 colonnes pour agent cards
- Session: 3 colonnes (sidebar + chat + logs)

### Tablet (768px - 1279px)
- Timeline horizontal scrollable
- Grid 2 colonnes
- Session: 2 colonnes (chat + logs, sidebar en drawer)

### Mobile (< 768px)
- Timeline: Vertical compact en sidebar
- Agent cards: 1 colonne, full width
- Session: 1 colonne, tabs pour chat/logs
- Navigation: Bottom tabs ou drawer

---

## 🎯 Exemples d'Usage

### Dashboard Projet Complet
```tsx
import { WorkflowTimeline } from '@/components/workflow/workflow-timeline';
import { AgentCardV2 } from '@/components/workflow/agent-card-v2';
import { GateCheckpoint } from '@/components/workflow/gate-checkpoint';

export default function ProjectDashboard({ project }) {
  return (
    <div className="min-h-screen bg-[var(--bg-primary)]">
      {/* Timeline en header */}
      <WorkflowTimeline
        currentPhase={project.currentPhase}
        phases={project.phases}
        gates={project.gates}
      />

      <div className="max-w-7xl mx-auto p-8 space-y-8">
        {/* Hero */}
        <div className="space-y-4">
          <h1 className="font-display text-3xl font-bold">
            {project.name}
          </h1>
          <p className="text-[var(--text-secondary)]">
            {project.description}
          </p>
        </div>

        {/* Next Gate */}
        <section>
          <h2 className="font-display text-xl font-semibold mb-4">
            Next Checkpoint
          </h2>
          <GateCheckpoint {...nextGate} />
        </section>

        {/* Active Agents */}
        <section>
          <h2 className="font-display text-xl font-semibold mb-4">
            Active Sessions
          </h2>
          <div className="grid md:grid-cols-2 gap-4">
            {activeAgents.map(agent => (
              <AgentCardV2 key={agent.name} {...agent} />
            ))}
          </div>
        </section>

        {/* Available Agents */}
        <section>
          <h2 className="font-display text-xl font-semibold mb-4">
            Available Agents
          </h2>
          <div className="grid md:grid-cols-4 gap-4">
            {availableAgents.map(agent => (
              <AgentCardV2 key={agent.name} {...agent} />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
```

### Session Interface
```tsx
export function SessionInterface({ session, project }) {
  return (
    <div className="h-screen flex flex-col bg-[var(--bg-primary)]">
      {/* Timeline header */}
      <WorkflowTimeline {...project.workflow} />

      {/* Main 3-column layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar */}
        <aside className="w-[200px] bg-[var(--bg-secondary)] p-4">
          <AgentCardCompact {...session.agent} />
          <WorkflowTimelineCompact {...project.workflow} />
        </aside>

        {/* Chat */}
        <main className="flex-1 flex flex-col">
          <ChatMessages messages={session.messages} />
          <InputBar onSend={handleSend} />
        </main>

        {/* Logs */}
        <aside className="w-[300px] bg-[var(--bg-secondary)] p-4">
          <LogsPanel logs={session.logs} />
        </aside>
      </div>
    </div>
  );
}
```

---

## 🚀 Démo Live

Pour voir le design system en action:

```bash
npm run dev
```

Puis visitez:
- **Component showcase**: http://localhost:3000/demo/design-system
- **Project dashboard**: http://localhost:3000/demo/project-dashboard

---

## 📚 Documentation Complète

- **Design System Specs**: `/docs/design-system-v2.md`
- **Integration Guide**: `/docs/design-integration-guide.md`
- **Component API**: Check component JSDoc comments

---

## ✨ Ce Qui Rend Ce Design Unique

1. **Workflow Always Visible**: Les 5 phases + gates sont TOUJOURS affichés
2. **Regulatory Distinction**: Impossible de confondre BMAD et BMAD-MD
3. **Gate-Centric**: Les portes ne sont pas cachées, elles sont des checkpoints critiques
4. **High Density**: Information dense mais scannable (pour power users)
5. **Dark Mode Premium**: Esthétique tool technique, pas "site web"
6. **Monospace Accents**: Renforce l'identité "developer tool"
7. **Medical + Dev Fusion**: Codes couleur critiques + UX moderne

**Pas un autre clone Bootstrap/Material**. Un design sur-mesure pour le développement de dispositifs médicaux.

---

**Version**: 2.0.0
**Status**: ✅ Prêt pour intégration
**Démo**: `/demo/design-system` + `/demo/project-dashboard`
