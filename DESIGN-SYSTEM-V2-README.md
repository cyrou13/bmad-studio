# BMAD Studio — Design System v2.0

**"Clinical Precision meets Developer Ergonomics"**

Un design system moderne pour BMAD Studio qui marie la rigueur du médical avec l'ergonomie des outils dev de classe mondiale (Linear, Raycast, Warp).

---

## 🎯 Objectif

Transformer BMAD Studio d'un outil "bootstrap générique" en une plateforme visuellement distinctive avec:
- ✅ **Workflow visible** — Les 5 phases du cycle médical toujours affichées
- ✅ **Agents régulateurs distincts** — BMAD-MD visuellement identifiable (orange glow)
- ✅ **Gates comme checkpoints** — R1-R5 + Final avec statut clair
- ✅ **Dark mode premium** — Esthétique outil technique moderne
- ✅ **Haute densité** — Information dense mais lisible
- ✅ **Animations fluides** — Transitions subtiles, jamais distrayantes

---

## 📦 Ce Qui a Été Créé

### Fichiers de Design System

```
src/
├── styles/
│   └── design-system.css              # 🎨 Variables CSS + utilities
├── components/
│   └── workflow/
│       ├── workflow-timeline.tsx      # ⏱️  Progression des phases
│       ├── agent-card-v2.tsx          # 🤖 Cartes agent (core + regulatory)
│       └── gate-checkpoint.tsx        # 🚪 Checkpoints avec requirements
└── app/
    └── demo/
        ├── design-system/             # 🎭 Showcase des composants
        └── project-dashboard/         # 📊 Dashboard projet complet
```

### Documentation

```
docs/
├── design-system-v2.md               # 📐 Spécifications complètes
├── design-integration-guide.md       # 🔧 Guide d'intégration pas-à-pas
└── design-showcase.md                # 🎨 Showcase visuel + exemples
```

---

## 🚀 Quick Start

### 1. Voir le Design System

```bash
npm run dev
```

Visitez:
- **Component showcase**: http://localhost:3000/demo/design-system
- **Project dashboard mockup**: http://localhost:3000/demo/project-dashboard

### 2. Comprendre la Direction

Lisez les docs dans cet ordre:
1. `docs/design-showcase.md` — Aperçu visuel rapide
2. `docs/design-system-v2.md` — Spécifications détaillées
3. `docs/design-integration-guide.md` — Guide d'intégration

### 3. Intégrer dans le Projet

Suivez le guide d'intégration (6 phases):
1. ✅ Setup (5 min) — Import CSS + fonts
2. ✅ Data model (30 min) — Add workflow fields
3. ⏳ Dashboard (1h) — Integrate timeline + cards
4. ⏳ Session (2h) — Update chat interface
5. ⏳ Agents (30 min) — Add metadata
6. ⏳ Testing — Visual regression tests

---

## 🎨 Composants Clés

### WorkflowTimeline

**Le cœur du système** — Montre la progression dans les 5 phases.

```tsx
import { WorkflowTimeline } from '@/components/workflow/workflow-timeline';

<WorkflowTimeline
  currentPhase="solutioning"
  phases={phases}
  gates={gates}
/>
```

Affiche:
```
┌───────────────────────────────────────────────────────────┐
│ ● Analysis ──● Planning ──◐ Solutioning ──○ Sprint ──○ Release │
│    R1 ✅       R2 ✅        R3 ⏳           R4 🔒     Final 🔒  │
└───────────────────────────────────────────────────────────┘
```

### AgentCard

**Distinction BMAD vs BMAD-MD** — Les agents régulateurs ont un glow orange.

```tsx
import { AgentCardV2 } from '@/components/workflow/agent-card-v2';

// Agent core BMAD
<AgentCardV2
  name="Winston"
  role="Solutions Architect"
  phases={['solutioning']}
  roles={[...]}
  status="available"
  onLaunch={() => launchAgent('winston')}
/>

// Agent BMAD-MD (regulatory)
<AgentCardV2
  name="Dr. Régis"
  role="Regulatory Affairs"
  isRegulatory={true}  // 🔑 Active le style regulatory
  phases={['analysis', 'planning', 'release']}
  roles={[...]}
  status="available"
  onLaunch={() => launchAgent('dr-regis')}
/>
```

Différences visuelles:
- 🟠 **Border orange** avec glow effect
- ⚖️ **Badge "BMAD-MD"** en haut
- 🌟 **Radial glow** au hover
- 🟠 **Bouton orange** (au lieu de bleu)

### GateCheckpoint

**Portes régulatoires** — Checkpoints avec requirements et statut.

```tsx
import { GateCheckpoint } from '@/components/workflow/gate-checkpoint';

<GateCheckpoint
  name="R3 Gate"
  status="pending"
  description="Architecture and implementation readiness"
  requirements={[
    { id: '1', label: 'Architecture approved', status: 'complete', owner: 'Winston' },
    { id: '2', label: 'Safety review complete', status: 'complete', owner: 'Dr. Hana' },
    { id: '3', label: 'Clinical validation plan', status: 'pending', owner: 'Dr. Claire' },
    // ...
  ]}
  onReview={() => router.push(`/gates/${gateId}`)}
/>
```

Status:
- ✅ **Passed**: Green, solid
- ⏳ **Pending**: Amber, pulsing glow
- 🔒 **Locked**: Grey, muted
- ⚠️ **Blocked**: Red, alert

---

## 🎨 Design Tokens

### Couleurs

```css
/* Base Dark Mode */
--bg-primary: #0a0a0b      /* Canvas */
--bg-secondary: #141416    /* Cards */
--text-primary: #ededef    /* High contrast */

/* Phases */
--phase-analysis: #10b981     /* Emerald */
--phase-planning: #6366f1     /* Indigo */
--phase-solutioning: #8b5cf6  /* Violet */
--phase-sprint: #f59e0b       /* Amber */
--phase-release: #ef4444      /* Red */

/* Regulatory */
--regulatory-primary: #f97316  /* Orange */
--regulatory-glow: rgba(249, 115, 22, 0.2)

/* Gates */
--gate-passed: #10b981    /* Green */
--gate-pending: #f59e0b   /* Amber */
--gate-locked: #6b6b70    /* Grey */
--gate-blocked: #ef4444   /* Red */
```

### Typographie

```css
--font-display: 'JetBrains Mono', monospace  /* Headings */
--font-body: 'Inter', sans-serif             /* Body text */
--font-mono: 'Fira Code', monospace          /* Code */
```

### Spacing (8px grid)

```css
--space-2: 0.5rem    /* 8px */
--space-4: 1rem      /* 16px */
--space-6: 1.5rem    /* 24px */
--space-8: 2rem      /* 32px */
```

---

## 🎬 Animations

### Page Load Choreography

```
 0ms: Timeline fades in
50ms: Phase nodes stagger (left → right)
100ms: Hero content slides up
150ms: Gate checkpoint slides up
200ms: Agent cards stagger in
300ms: Activity feed slides up
```

### Classes Utilitaires

```css
.animate-fadeIn       /* Fade in */
.animate-slideInUp    /* Slide up + fade */
.animate-pulse        /* Pulsing effect */

.stagger-1           /* Delay 50ms */
.stagger-2           /* Delay 100ms */
.stagger-3           /* Delay 150ms */
```

---

## 📱 Responsive

### Desktop (1280px+)
- Timeline horizontal full width
- Agent cards: Grid 2-4 colonnes
- Session: 3 colonnes (sidebar + chat + logs)

### Tablet (768-1279px)
- Timeline horizontal scrollable
- Agent cards: Grid 2 colonnes
- Session: 2 colonnes (sidebar drawer)

### Mobile (<768px)
- Timeline: Vertical compact
- Agent cards: 1 colonne
- Session: 1 colonne + bottom tabs

---

## 🎯 Pourquoi Ce Design Fonctionne

### 1. Workflow Toujours Visible
L'utilisateur sait **toujours** où il est dans le cycle (Analysis → Release).

### 2. Regulatory Distinction
Les agents BMAD-MD sont **impossibles à manquer** (glow orange, badge).

### 3. Gates = Checkpoints
Les portes R1-R5 sont des **checkpoints critiques**, pas des métadonnées cachées.

### 4. Densité d'Information
Power users (devs, QA) apprécient la **densité lisible**.

### 5. Dark Mode Premium
Esthétique **tool technique** (pas site web générique).

### 6. Medical + Dev Fusion
Codes couleur critiques (medical) + UX moderne (dev tools).

---

## 🚦 Roadmap d'Intégration

### Phase 1: Setup ✅
- [x] Design system CSS created
- [x] Core components implemented
- [x] Demo pages created
- [x] Documentation written

### Phase 2: Data Model ⏳
- [ ] Add workflow fields to Project schema
- [ ] Create Gate model
- [ ] Add isRegulatory to Session
- [ ] Seed gates for new projects

### Phase 3: Dashboard Integration ⏳
- [ ] Replace project dashboard
- [ ] Add WorkflowTimeline to header
- [ ] Update agent cards with v2
- [ ] Add gate checkpoint display

### Phase 4: Session Interface ⏳
- [ ] Add timeline to session layout
- [ ] Update chat panel styles
- [ ] Add logs panel
- [ ] Implement 3-column layout

### Phase 5: Agent Metadata ⏳
- [ ] Create agent metadata file
- [ ] Flag regulatory agents
- [ ] Map agents to phases
- [ ] Add role descriptions

### Phase 6: Polish & Testing ⏳
- [ ] Add stagger animations
- [ ] Visual regression tests
- [ ] Mobile optimization
- [ ] Performance testing

---

## 📚 Documentation

| Document                          | Description                              |
|-----------------------------------|------------------------------------------|
| `docs/design-system-v2.md`        | 📐 Spécifications complètes             |
| `docs/design-integration-guide.md`| 🔧 Guide d'intégration détaillé        |
| `docs/design-showcase.md`         | 🎨 Showcase visuel + exemples           |
| `DESIGN-SYSTEM-V2-README.md`      | 📖 Ce fichier (vue d'ensemble)         |

---

## 🎓 Exemples d'Usage

### Dashboard Projet

```tsx
import { WorkflowTimeline } from '@/components/workflow/workflow-timeline';
import { AgentCardV2 } from '@/components/workflow/agent-card-v2';
import { GateCheckpoint } from '@/components/workflow/gate-checkpoint';

export default function ProjectDashboard({ project }) {
  return (
    <div className="min-h-screen bg-[var(--bg-primary)]">
      {/* Timeline header */}
      <WorkflowTimeline
        currentPhase={project.currentPhase}
        phases={project.phases}
        gates={project.gates}
      />

      <div className="max-w-7xl mx-auto p-8 space-y-8">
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

---

## 🛠️ Customisation

### Changer les Couleurs de Phase

Edit `src/styles/design-system.css`:

```css
:root {
  --phase-analysis: #10b981;    /* Change to your color */
  --phase-planning: #6366f1;    /* ... */
}
```

### Ajouter une Nouvelle Phase

1. Add phase to Prisma enum
2. Add phase color in design-system.css
3. Update phase arrays in components
4. Create gate for new phase

### Créer des Variantes de Composants

Extend existing components:

```tsx
import { AgentCardV2 } from '@/components/workflow/agent-card-v2';

export function MyCustomAgentCard(props) {
  return (
    <AgentCardV2
      {...props}
      className="my-custom-class"
    >
      {/* Custom content */}
    </AgentCardV2>
  );
}
```

---

## 🐛 Troubleshooting

### Timeline ne s'affiche pas
- Vérifiez que `design-system.css` est importé
- Vérifiez les props `phases` et `gates`

### Agents regulatory sans style orange
- Vérifiez que `isRegulatory={true}`
- Vérifiez l'import de `design-system.css`

### Animations ne marchent pas
- Vérifiez les classes `.animate-*`
- User peut avoir disabled animations (prefers-reduced-motion)

---

## 🎉 Ce Qui Rend Ce Design Unique

1. ✅ **Workflow Always Visible** — Pas caché dans un menu
2. ✅ **Regulatory First-Class** — Pas un afterthought
3. ✅ **Gate-Centric Progress** — Checkpoints visibles
4. ✅ **High Density** — Information dense mais lisible
5. ✅ **Dark Premium** — Tool technique, pas site web
6. ✅ **Medical + Dev Fusion** — Unique à ce domaine

**Pas un autre clone Bootstrap.** Un design sur-mesure pour le développement de dispositifs médicaux.

---

## 📞 Support

**Questions?**
- Lisez `docs/design-integration-guide.md`
- Consultez les démos: `/demo/design-system`
- Vérifiez `docs/design-system-v2.md` pour les specs

**Issues?**
- Ouvrez une issue dans le repo
- Vérifiez la section Troubleshooting

---

**Version**: 2.0.0
**Status**: ✅ Core components ready, integration in progress
**Date**: 2026-02-10

---

**Prochaines étapes**:
1. ✅ Review design system
2. ⏳ Complete data model integration
3. ⏳ Update project dashboard
4. ⏳ Update session interface
5. ⏳ Add agent metadata
6. ⏳ Test + polish
