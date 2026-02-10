# BMAD Studio Design System v2.0

**Concept**: Clinical Precision meets Developer Ergonomics

---

## 🎨 Visual Direction

### Core Aesthetic Philosophy

**"Surgical Minimalism"** — Every pixel has a purpose. Zero decoration without function. Maximum clarity and density.

**Inspirations**:
- **Linear**: Keyboard-first, high-density information architecture
- **Raycast**: Command palette UX, instant feedback, fluid animations
- **Warp Terminal**: Modern terminal aesthetics, monospace sophistication
- **Medical Dashboards**: Color-coded criticality, clear status indicators, audit trails

### Key Differentiators

1. **Workflow-First Design**: The 5-phase medical device lifecycle is ALWAYS visible
2. **Regulatory Distinction**: BMAD-MD agents have unmistakable visual identity (orange glow, badge)
3. **Gate-Centric Progress**: R1-R5 gates are first-class UI citizens, not hidden metadata
4. **Agent Personalities**: Each agent is visually distinct with clear role indication
5. **High Information Density**: Dense but scannable — power users appreciate efficiency

---

## 🎭 Design System Components

### 1. Typography

```
Display: JetBrains Mono (monospace authority)
Body:    Inter Variable (optimal legibility)
Code:    Fira Code (ligatures for technical content)
```

**Reasoning**:
- JetBrains Mono: Engineering tool identity, excellent readability at all sizes
- Inter: Industry-standard body font, exceptional hinting, neutral personality
- Fira Code: Beautiful ligatures for code snippets, logs, technical output

**Scale**:
- `text-xs`: 12px — Labels, tags, metadata
- `text-sm`: 14px — Secondary text, descriptions
- `text-base`: 16px — Body text (default)
- `text-lg`: 18px — Emphasized body
- `text-xl`: 20px — Small headings
- `text-2xl`: 24px — Section headings
- `text-3xl`: 30px — Page headings
- `text-4xl`: 36px — Hero text

### 2. Color Palette

#### Base (Dark Mode Premium)
```css
--bg-primary:    #0a0a0b  /* Almost black canvas */
--bg-secondary:  #141416  /* Card backgrounds */
--bg-tertiary:   #1c1c1f  /* Elevated surfaces */
--bg-elevated:   #232327  /* Popovers, modals */

--text-primary:   #ededef  /* High contrast white */
--text-secondary: #a1a1aa  /* Muted grey */
--text-tertiary:  #6b6b70  /* Very muted */

--border-subtle:  #27272a  /* Hairline dividers */
--border-default: #3a3a3f  /* Standard borders */
--border-focus:   #52525b  /* Focused elements */
```

#### Phase Colors (Workflow Stages)
```css
--phase-analysis:    #10b981  /* Emerald — Discovery, research */
--phase-planning:    #6366f1  /* Indigo — Strategy, requirements */
--phase-solutioning: #8b5cf6  /* Violet — Architecture, design */
--phase-sprint:      #f59e0b  /* Amber — Execution, development */
--phase-release:     #ef4444  /* Red — Validation, submission */
```

**Each phase color has background/border variants**:
```css
--phase-{name}-bg:     rgba(color, 0.1)
--phase-{name}-border: rgba(color, 0.3)
```

#### Regulatory (BMAD-MD)
```css
--regulatory-primary: #f97316  /* Orange — High visibility */
--regulatory-bg:      rgba(249, 115, 22, 0.1)
--regulatory-border:  rgba(249, 115, 22, 0.4)
--regulatory-glow:    rgba(249, 115, 22, 0.2)
```

**Why orange?**
- High visibility without alarm (unlike red)
- Distinct from phase colors
- Medical/safety connotation (warning, caution, attention)
- Complements dark theme

#### Gate Status
```css
--gate-passed:  #10b981  /* Green — Approved */
--gate-pending: #f59e0b  /* Amber — Under review */
--gate-locked:  #6b6b70  /* Grey — Not yet accessible */
--gate-blocked: #ef4444  /* Red — Issue requires resolution */
```

#### Semantic
```css
--success: #10b981
--warning: #f59e0b
--error:   #ef4444
--info:    #3b82f6
```

### 3. Spacing & Sizing

**8px Grid System**:
```
--space-1:  4px
--space-2:  8px
--space-3:  12px
--space-4:  16px
--space-5:  20px
--space-6:  24px
--space-8:  32px
--space-10: 40px
--space-12: 48px
```

**Border Radius**:
```
--radius-sm: 6px   /* Small elements (tags, pills) */
--radius-md: 8px   /* Default (buttons, inputs) */
--radius-lg: 12px  /* Cards, panels */
--radius-xl: 16px  /* Large containers */
```

### 4. Shadows & Effects

```css
--shadow-sm: 0 1px 2px rgba(0,0,0,0.3)
--shadow-md: 0 4px 6px rgba(0,0,0,0.4)
--shadow-lg: 0 10px 15px rgba(0,0,0,0.5)
--shadow-xl: 0 20px 25px rgba(0,0,0,0.6)

--shadow-glow:            0 0 20px rgba(59,130,246,0.4)    /* Accent glow */
--shadow-glow-regulatory: 0 0 20px var(--regulatory-glow)  /* Regulatory glow */
```

### 5. Animations

**Timing Functions**:
```css
--transition-fast: 150ms cubic-bezier(0.4, 0, 0.2, 1)  /* Instant feedback */
--transition-base: 250ms cubic-bezier(0.4, 0, 0.2, 1)  /* Default transitions */
--transition-slow: 350ms cubic-bezier(0.4, 0, 0.2, 1)  /* Large movements */
--transition-bounce: 400ms cubic-bezier(0.68, -0.55, 0.265, 1.55)  /* Playful */
```

**Key Animations**:
- `fadeIn`: Opacity 0→1 (250ms)
- `slideInUp`: Translate Y + fade (250ms)
- `slideInRight`: Translate X + fade (250ms)
- `scaleIn`: Scale 0.95→1 + fade (250ms)
- `pulse`: Opacity oscillation (2s infinite)
- `shimmer`: Loading skeleton effect

**Stagger Pattern**:
List items animate with 50ms delay increments:
```css
.stagger-1 { animation-delay: 50ms; }
.stagger-2 { animation-delay: 100ms; }
.stagger-3 { animation-delay: 150ms; }
...
```

---

## 📐 Component Specifications

### WorkflowTimeline

**Purpose**: Show current phase, completed phases, next phases, and gate status at a glance.

**Anatomy**:
```
┌─────────────────────────────────────────────────────────────────┐
│ Background: --bg-secondary                                      │
│ Border-bottom: --border-default                                 │
│                                                                  │
│  [●]─────────[●]─────────[◐]─────────[○]─────────[○]           │
│  Analysis    Planning   Solutioning  Sprint      Release       │
│   R1 ✅       R2 ✅        R3 ⏳        R4 🔒       Final 🔒      │
└─────────────────────────────────────────────────────────────────┘
```

**States**:
- **Completed** (●): Filled circle, phase color, ✓ icon
- **Active** (◐): Outline circle, pulsing glow, animated
- **Pending** (○): Outline circle, muted color

**Interactions**:
- Hover phase → Tooltip with phase details
- Click phase → Jump to phase-specific agents/artifacts
- Gate badges show status at a glance

**Mobile**: Collapses to vertical sidebar timeline

---

### AgentCard

**Purpose**: Present agent role, availability, phase relevance, and regulatory status.

**Layout**:
```
┌────────────────────────────────────────┐
│ ⚖️ BMAD-MD (if regulatory)            │ ← Optional glow border
├────────────────────────────────────────┤
│  [Avatar]  Dr. Régis                   │
│            Regulatory Affairs    [Available]
│            📍 analysis | planning | release
│                                        │
│  (Expandable role details)             │
│                                        │
│  [Launch Agent]  [↓]                  │
└────────────────────────────────────────┘
```

**Regulatory Variant**:
- Orange border (`--regulatory-border`)
- Top accent gradient line (orange glow)
- Badge: `⚖️ BMAD-MD`
- Radial glow on hover

**Status Badge**:
- Available: Green dot
- Busy: Amber dot + "In Session" button disabled
- Offline: Grey dot

**Phase Tags**:
- Colored pills matching phase colors
- Show first 3, "+N more" if needed

**Expandable Section**:
- Click ↓ arrow to expand
- Shows role breakdown by phase:
  ```
  ANALYSIS
  • Regulatory scoping
  • SaMD classification

  PLANNING
  • PRD regulatory enrichment
  ```

---

### GateCheckpoint

**Purpose**: Show gate requirements, completion status, and allow review action.

**Layout**:
```
┌──────────────────────────────────────────────┐
│ [Progress Bar: 4/7 complete]                 │ ← Color-coded by status
├──────────────────────────────────────────────┤
│  [⏳]  R3 Gate          [PENDING REVIEW]     │
│        Architecture and implementation       │
│        readiness review                      │
│                                              │
│  Requirements: 4/7 (57%)                     │
│  [████████░░░░░░] 57%                        │
│                                              │
│  ▼ (Click to expand)                         │
│                                              │
│  ✓ Architecture document approved (Winston) │
│  ✓ Safety review completed (Dr. Hana)       │
│  ○ Clinical validation plan (Dr. Claire)     │
│  ✗ Epics and stories defined (Bob)          │
│  ...                                         │
│                                              │
│  [Review Gate] ← Call to action              │
└──────────────────────────────────────────────┘
```

**Status Effects**:
- **Passed**: Green border, solid progress bar, ✓ icon
- **Pending**: Amber border, pulsing glow, ⏳ icon
- **Locked**: Grey border, muted, 🔒 icon
- **Blocked**: Red border, ⚠ icon

**Progress Bar**:
- Top 1px line showing % complete
- Updates in real-time as requirements complete

**Compact Variant** (for timeline inline):
```
[⏳ R3  4/7]
```

---

### Session Interface (Chat Panel)

**Purpose**: Interactive agent conversation with full context visibility.

**Layout (3-column)**:
```
┌──────────────────────────────────────────────────────────────┐
│ WorkflowTimeline (full width)                                │
├───────────┬─────────────────────────────┬────────────────────┤
│           │                             │                    │
│ Sidebar   │  Chat Messages              │  Logs/Context      │
│ (200px)   │  (flex-1)                   │  (300px)           │
│           │                             │                    │
│ • Agent   │  [User Message]             │  🔍 Working...     │
│   Info    │  [Agent Response]           │  📝 Reading file   │
│           │  [User Message]             │  ✅ Analysis done  │
│ • Phase   │  [Agent Response]           │                    │
│   Context │                             │  📂 Artifacts:     │
│           │                             │  • arch-v2.md      │
│ • Quick   │  ┌─────────────────┐       │  • fmea.xlsx       │
│   Actions │  │ Input Bar       │       │                    │
│           │  └─────────────────┘       │                    │
└───────────┴─────────────────────────────┴────────────────────┘
```

**Key Features**:
- Sidebar shows agent card (compact), current phase, related artifacts
- Main chat area with streaming responses
- Right panel shows real-time logs (parsec stream events)
- Input bar always visible at bottom
- Artifacts appear inline with download/view actions

**Mobile**: Collapses to single column, tabs for Chat/Logs

---

## 🎬 Animation Choreography

### Page Load Sequence

1. **WorkflowTimeline** fades in (0ms)
2. **Phase nodes** stagger in left-to-right (50ms delay each)
3. **Hero content** slides up (100ms)
4. **Gate checkpoint** slides up (150ms)
5. **Agent cards** stagger in (200ms, 50ms delay per card)
6. **Activity feed** slides up (300ms)

### Interactions

**Agent Card Launch**:
1. Card scales 0.98 on click
2. Loading spinner appears
3. Fade to session interface (300ms)

**Gate Review**:
1. Gate card pulses
2. Modal slides up from bottom
3. Requirements list staggers in

**Phase Transition**:
1. Timeline progress bar animates width (700ms)
2. Active phase pulse transitions to next
3. Gate status updates with color transition

---

## 📱 Responsive Behavior

### Desktop (1280px+)
- Full 3-column layout for sessions
- Grid layouts for agent cards (2-4 columns)
- Timeline horizontal

### Tablet (768px - 1279px)
- 2-column agent grids
- Session interface: 2-column (chat + logs, sidebar in drawer)
- Timeline horizontal (scrollable)

### Mobile (< 768px)
- Single column
- Timeline becomes vertical compact sidebar
- Agent cards full width
- Session interface: Single column with bottom tabs
- Drawers for secondary content

---

## 🎯 Implementation Priority

### Phase 1: Core Components (Current)
✅ Design system CSS variables
✅ WorkflowTimeline component
✅ AgentCard component (regular + regulatory)
✅ GateCheckpoint component
✅ Demo pages

### Phase 2: Integration
- [ ] Replace existing project dashboard with new design
- [ ] Integrate WorkflowTimeline into all project views
- [ ] Update agent discovery page with new cards
- [ ] Implement gate status tracking in DB

### Phase 3: Session Interface
- [ ] Redesign session chat panel
- [ ] Add logs panel with parsec events
- [ ] Artifact inline display
- [ ] Session toolbar with phase context

### Phase 4: Polish & Animations
- [ ] Stagger animations on lists
- [ ] Page transition choreography
- [ ] Micro-interactions (hover, focus, active states)
- [ ] Loading skeletons

### Phase 5: Mobile Optimization
- [ ] Touch-optimized interactions
- [ ] Drawer navigation
- [ ] Responsive timeline
- [ ] Mobile-first session interface

---

## 🎨 Visual Mockups (ASCII Wireframes)

### Dashboard - Desktop
```
┌──────────────────────────────────────────────────────────────────────┐
│ ● Analysis ──● Planning ──◐ Solutioning ──○ Sprint ──○ Release      │
│    R1 ✅       R2 ✅        R3 ⏳           R4 🔒     Final 🔒        │
├──────────────────────────────────────────────────────────────────────┤
│                                                                       │
│  CardioVision AI  [Class IIb SaMD]                    [Files] [Sessions]
│  AI-powered cardiac imaging analysis platform                        │
│                                                                       │
│  [12 days] [45 total] [24 artifacts] [2/5 gates] [40% progress]     │
│                                                                       │
│  ┌─────────────────────── Next Checkpoint ────────────────────────┐  │
│  │ [⏳] R3 Gate                                    [PENDING REVIEW] │  │
│  │      Architecture and implementation readiness review           │  │
│  │      Requirements: 4/7 (57%)  [████████░░░░░░]                 │  │
│  │      [Review Gate]                                              │  │
│  └─────────────────────────────────────────────────────────────────┘  │
│                                                                       │
│  Active Sessions (2)                                                 │
│  ┌──────────────────────┐  ┌────────────────────────────┐           │
│  │ Winston              │  │ ⚖️ Dr. Hana                 │           │
│  │ Solutions Architect  │  │ Risk Management  [BMAD-MD] │           │
│  │ 📍 solutioning       │  │ 📍 solutioning | sprint    │           │
│  │ [In Session]         │  │ [In Session]               │           │
│  └──────────────────────┘  └────────────────────────────┘           │
│                                                                       │
│  Available Agents (4)                                                │
│  ┌───────────┐  ┌──────────┐  ┌─────────┐  ┌──────────┐            │
│  │ Dr. Claire│  │ Bob      │  │ Quentin │  │ SecureMax│            │
│  │ ⚖️         │  │          │  │ ⚖️       │  │ ⚖️        │            │
│  └───────────┘  └──────────┘  └─────────┘  └──────────┘            │
│                                                                       │
│  Recent Activity                                                     │
│  • Winston completed System Architecture v2.1  (30m ago)            │
│  • Dr. Hana updated Risk Management File  (1h ago)                  │
│  • Winston created SOUP Inventory List  (2h ago)                    │
│                                                                       │
└──────────────────────────────────────────────────────────────────────┘
```

### Session Interface - Desktop
```
┌──────────────────────────────────────────────────────────────────────┐
│ ● Analysis ──● Planning ──◐ Solutioning ──○ Sprint ──○ Release      │
├────────┬──────────────────────────────────────────────┬──────────────┤
│        │                                              │              │
│ [👤]   │  User: Can you review the SOUP list and     │ 🔍 Working   │
│ Winston│       identify any high-risk dependencies?  │              │
│        │                                              │ Actions:     │
│ 📍 R3  │  ┌────────────────────────────────────────┐ │ • Read SOUP  │
│        │  │ Winston: I'll analyze the SOUP list... │ │ • Analyze    │
│ Status:│  │                                         │ │              │
│ Busy   │  │ I've identified 3 high-risk items:     │ │ ✅ Complete  │
│        │  │ 1. TensorFlow 2.x (ML core)            │ │              │
│ [View  │  │ 2. OpenCV (image processing)           │ │ 📂 Artifacts:│
│ Phase] │  │ 3. Redis (data caching)                │ │              │
│        │  │                                         │ │ • soup-      │
│ [View  │  │ 📄 Generated: soup-risk-analysis.md    │ │   risk.md    │
│ Logs]  │  │    [View] [Download]                   │ │              │
│        │  └────────────────────────────────────────┘ │ Session:     │
│        │                                              │ 45m active   │
│        │  ┌──────────────────────────────────────┐  │ 12 messages  │
│        │  │ Type your message...          [Send]│  │              │
│        │  └──────────────────────────────────────┘  │              │
└────────┴──────────────────────────────────────────────┴──────────────┘
```

---

## 🚀 Design Rationale

### Why This Approach Works

1. **Workflow Visibility**: Users always know where they are in the 5-phase lifecycle
2. **Regulatory Emphasis**: BMAD-MD agents are unmistakable (critical for compliance)
3. **Gate-First Progress**: Gates are checkpoints, not afterthoughts
4. **High Density**: Power users (developers, QA engineers) value information density
5. **Dark Mode**: Technical tool aesthetic, reduces eye strain for long sessions
6. **Monospace Accents**: Reinforces "developer tool" identity
7. **Subtle Animations**: Professional, not distracting
8. **Color-Coded Phases**: Quick visual scanning of project status

### What Makes This Distinctive

- **Not another Bootstrap clone**: Custom design language
- **Medical + Dev hybrid**: Unique to this domain
- **Workflow embedded in UI**: Not hidden in dropdowns
- **Agent personalities**: Each agent feels distinct
- **Regulatory first-class**: Not an afterthought badge

---

## 📚 Next Steps

1. **Review this design system** with stakeholders
2. **Iterate on component specs** based on feedback
3. **Implement Phase 2** (integration into existing views)
4. **User test** with target users (medtech developers)
5. **Refine animations** based on performance testing
6. **Document component API** for developers

---

**Design System Version**: 2.0.0
**Last Updated**: 2026-02-10
**Status**: ✅ Core components implemented, ready for integration
