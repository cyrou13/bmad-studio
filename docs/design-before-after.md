# BMAD Studio — Before vs After

Comparaison visuelle entre l'ancien design et le nouveau Design System v2.0.

---

## 🔴 BEFORE: Problèmes Identifiés

### Dashboard Projet

**État actuel (générique)**:
```
┌─────────────────────────────────────────────┐
│ BMAD Studio                          [Menu] │
├─────────────────────────────────────────────┤
│                                             │
│  CardioVision AI                            │
│  /path/to/project                           │
│                                             │
│  [View Files] [View Sessions]               │
│                                             │
│  Available Agents:                          │
│  • BMad Master - Product Strategy           │
│  • Mary - Market Research                   │
│  • Jake - Product Manager                   │
│  • Dr. Régis - Regulatory Affairs           │  ← Pas distinct!
│  • Winston - Solutions Architect            │
│  • Dr. Hana - Risk Management               │  ← Pas distinct!
│  ...                                        │
│                                             │
└─────────────────────────────────────────────┘
```

**Problèmes**:
- ❌ Pas de visibilité sur le workflow (où sommes-nous dans le cycle?)
- ❌ Agents BMAD-MD (régulateurs) **indistinguables** des agents core
- ❌ Aucune notion de "gate" ou checkpoint
- ❌ UI générique "Bootstrap/Material" sans personnalité
- ❌ Liste plate d'agents sans contexte de phase
- ❌ Pas de progression visuelle
- ❌ Aucun statut d'availability des agents

### Session Interface

**État actuel**:
```
┌─────────────────────────────────────────────┐
│ Session with Winston                [Close] │
├─────────────────────────────────────────────┤
│                                             │
│  User: Can you review the SOUP list?       │
│                                             │
│  Winston: I'll analyze the SOUP list...    │
│  I've identified 3 high-risk items:        │
│  1. TensorFlow 2.x                         │
│  2. OpenCV                                 │
│  3. Redis                                  │
│                                             │
│  ┌─────────────────────────────────────┐  │
│  │ Type your message...          [Send]│  │
│  └─────────────────────────────────────┘  │
│                                             │
└─────────────────────────────────────────────┘
```

**Problèmes**:
- ❌ Pas de contexte de workflow (quelle phase? quel gate?)
- ❌ Logs cachés (utilisateur ne voit pas ce que l'agent fait)
- ❌ Pas d'indication de phase/rôle de l'agent
- ❌ Artifacts non mis en évidence
- ❌ Aucun lien avec le workflow global

### Agent Discovery

**État actuel**:
```
Available Agents:

[List]
• BMad Master - Product Strategy
• Mary - Market Research
• Jake - Product Manager
• Dr. Régis - Regulatory Affairs     ← Important mais pas distinct
• Sally - UX Designer
• Winston - Solutions Architect
• Dr. Hana - Risk Management         ← Important mais pas distinct
• Dr. Claire - Clinical Validation   ← Important mais pas distinct
• Bob - Backlog Manager
• Annette - Developer
• Quinn - QA Tester
• Quentin - Quality Assurance        ← Important mais pas distinct
• SecureMax - Security Engineer      ← Important mais pas distinct
...
```

**Problèmes**:
- ❌ Liste plate, pas de groupement
- ❌ Agents régulateurs (BMAD-MD) **invisibles** visuellement
- ❌ Aucune indication de phase d'intervention
- ❌ Pas de notion de rôle collaborative (ex: Winston + Dr. Hana + Quentin pour safety review)
- ❌ Aucun statut (available/busy/offline)

---

## 🟢 AFTER: Design System v2.0

### Dashboard Projet

**Nouveau design**:
```
┌──────────────────────────────────────────────────────────────────────┐
│ ● Analysis ──● Planning ──◐ Solutioning ──○ Sprint ──○ Release      │ ← WORKFLOW VISIBLE
│    R1 ✅       R2 ✅        R3 ⏳           R4 🔒     Final 🔒        │ ← GATES VISIBLES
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
│  ┌──────────────────────┐  ┌─────────────────────────────────────┐ │
│  │ [W] Winston          │  │ ⚖️ [D] Dr. Hana       [BMAD-MD]     │ │ ← REGULATORY DISTINCT
│  │ Solutions Architect  │  │ Risk Management                      │ │
│  │ 📍 solutioning  [●] │  │ 📍 solutioning | sprint  [●]        │ │
│  │ [In Session]  [↓]   │  │ [In Session]  [↓]                   │ │
│  └──────────────────────┘  └─────────────────────────────────────┘ │
│                              ↑ Orange glow border                    │
│                                                                       │
│  Available Agents (4)                                                │
│  ┌───────────────────┐  ┌──────────────┐  ┌──────────┐  ┌────────┐ │
│  │ ⚖️ Dr. Claire      │  │ Bob          │  │ ⚖️ Quentin│  │ ⚖️ SecureMax│
│  │ Clinical Valid.   │  │ Backlog Mgr  │  │ QA       │  │ Security│ │
│  │ 📍 solutioning    │  │ 📍 solutioning│  │ 📍 sprint│  │ 📍 sol. │ │
│  │ [Launch] [↓]     │  │ [Launch] [↓] │  │ [Launch] │  │ [Launch]│ │
│  └───────────────────┘  └──────────────┘  └──────────┘  └────────┘ │
│   ↑ Orange border                          ↑ Orange     ↑ Orange    │
│                                                                       │
│  Recent Activity                                                     │
│  • Winston completed System Architecture v2.1  (30m ago)            │
│  • Dr. Hana updated Risk Management File  (1h ago)                  │
│  • Winston created SOUP Inventory List  (2h ago)                    │
│                                                                       │
└──────────────────────────────────────────────────────────────────────┘
```

**Améliorations**:
- ✅ **WorkflowTimeline** en header permanent (toujours visible)
- ✅ **Gates avec statut** (✅ passed, ⏳ pending, 🔒 locked)
- ✅ **Next Gate** mis en évidence avec requirements progress
- ✅ **Agents BMAD-MD** visuellement distincts (orange glow, badge ⚖️)
- ✅ **Phase tags** sur chaque agent (où il intervient)
- ✅ **Status indicators** (● available, busy, offline)
- ✅ **Metrics** clairs (days, artifacts, progress)
- ✅ **Recent activity** avec timestamps

### Session Interface

**Nouveau design**:
```
┌──────────────────────────────────────────────────────────────────────┐
│ ● Analysis ──● Planning ──◐ Solutioning ──○ Sprint ──○ Release      │ ← WORKFLOW HEADER
├────────┬──────────────────────────────────────────────┬──────────────┤
│        │                                              │              │
│ [👤]   │  User: Can you review the SOUP list and     │ 🔍 Working   │ ← LOGS PANEL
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
│ [View  │  │ 📄 Generated: soup-risk-analysis.md    │ │   risk.md    │ ← ARTIFACTS
│ Logs]  │  │    [View] [Download]                   │ │              │
│        │  └────────────────────────────────────────┘ │ Session:     │
│        │                                              │ 45m active   │
│        │  ┌──────────────────────────────────────┐  │ 12 messages  │
│        │  │ Type your message...          [Send]│  │              │
│        │  └──────────────────────────────────────┘  │              │
└────────┴──────────────────────────────────────────────┴──────────────┘
```

**Améliorations**:
- ✅ **3-column layout** (sidebar + chat + logs)
- ✅ **Workflow header** (contexte permanent)
- ✅ **Sidebar agent card** (compact avec info phase/gate)
- ✅ **Logs panel** en temps réel (utilisateur voit ce que l'agent fait)
- ✅ **Artifacts inline** avec actions (View/Download)
- ✅ **Session metrics** (duration, message count)
- ✅ **Phase context** visible (on sait pour quel gate on travaille)

### Agent Cards Comparison

#### BEFORE (flat list)
```
• Dr. Régis - Regulatory Affairs
  [Launch]
```

#### AFTER (rich card)
```
┌────────────────────────────────────────┐
│ ⚖️ BMAD-MD  ───────────────────────────│ ← Orange accent line (glowing)
├────────────────────────────────────────┤
│  [D]  Dr. Régis              [●]       │
│       Regulatory Affairs  Available    │
│       📍 analysis | planning | release │
│                                        │
│  (Expandable details ↓)                │
│                                        │
│  [Launch Agent]  [↓]                  │
└────────────────────────────────────────┘
   ↑ Orange glow border
```

**Expanded**:
```
┌────────────────────────────────────────┐
│ ⚖️ BMAD-MD  ───────────────────────────│
├────────────────────────────────────────┤
│  [D]  Dr. Régis              [●]       │
│       Regulatory Affairs  Available    │
│       📍 analysis | planning | release │
│                                        │
│  ANALYSIS                              │
│  • Regulatory scoping                  │
│  • SaMD classification                 │
│  • Standards identification            │
│                                        │
│  PLANNING                              │
│  • PRD regulatory enrichment           │
│  • Compliance planning                 │
│                                        │
│  RELEASE                               │
│  • Design History File                 │
│  • Submission package                  │
│  • FDA/CE submission                   │
│                                        │
│  [Launch Agent]  [↑]                  │
└────────────────────────────────────────┘
```

**Améliorations**:
- ✅ **Visual distinction** (orange border + glow + badge)
- ✅ **Phase tags** (où l'agent intervient)
- ✅ **Status indicator** (available/busy/offline)
- ✅ **Expandable details** (rôles par phase)
- ✅ **Last active** timestamp

---

## 📊 Comparaison Feature-by-Feature

| Feature                          | BEFORE | AFTER |
|----------------------------------|--------|-------|
| **Workflow visibility**          | ❌ None | ✅ Always visible timeline |
| **Gate checkpoints**             | ❌ Hidden | ✅ Prominent with status |
| **Regulatory distinction**       | ❌ No visual difference | ✅ Orange glow + badge |
| **Phase context**                | ❌ Not shown | ✅ Tags on every agent |
| **Agent status**                 | ❌ Unknown | ✅ Available/Busy/Offline |
| **Progress tracking**            | ❌ No metrics | ✅ Days, artifacts, % complete |
| **Gate requirements**            | ❌ Not shown | ✅ Checklist with progress bar |
| **Session logs**                 | ❌ Hidden | ✅ Real-time panel |
| **Artifacts**                    | ❌ Buried | ✅ Inline with actions |
| **Agent role details**           | ❌ Generic | ✅ Expandable per-phase |
| **Dark mode**                    | ❌ Light generic | ✅ Premium dark theme |
| **Typography**                   | ❌ System fonts | ✅ JetBrains Mono + Inter |
| **Animations**                   | ❌ None | ✅ Subtle, fluid transitions |
| **Information density**          | ❌ Low | ✅ High but readable |
| **Mobile responsive**            | ⚠️ Basic | ✅ Optimized layouts |

---

## 🎯 Impact Utilisateur

### Pour les Développeurs

**BEFORE**:
- ❓ "Où en est mon projet dans le cycle?"
- ❓ "Quel agent dois-je lancer maintenant?"
- ❓ "Quels sont les agents régulateurs?"
- ❓ "Qu'est-ce qui bloque mon passage au sprint?"

**AFTER**:
- ✅ **Timeline** montre immédiatement la phase actuelle
- ✅ **Phase tags** indiquent quels agents sont pertinents maintenant
- ✅ **Orange glow** rend les agents régulateurs impossible à manquer
- ✅ **Gate checkpoint** liste exactement ce qui manque pour avancer

### Pour les Regulatory Affairs

**BEFORE**:
- ❓ "Comment savoir si un agent est BMAD-MD ou core?"
- ❓ "Où est-on dans la validation régulatoire?"
- ❓ "Quels documents manquent pour R3?"

**AFTER**:
- ✅ **Badge ⚖️ BMAD-MD** + orange glow = identification instantanée
- ✅ **Gates R1-R5** affichés en permanence avec statut
- ✅ **Requirements checklist** dans chaque gate avec owner

### Pour les QA/Test

**BEFORE**:
- ❓ "Qu'est-ce que l'agent fait en ce moment?"
- ❓ "Quels artifacts ont été générés?"
- ❓ "Comment tracer l'activité?"

**AFTER**:
- ✅ **Logs panel** en temps réel (lecture fichiers, analyses, etc.)
- ✅ **Artifacts inline** avec download/view immédiat
- ✅ **Recent activity feed** avec timestamps et liens

---

## 🎨 Avant-Après Visuel

### Color Palette

**BEFORE**:
```
Generic Bootstrap colors:
  #ffffff  White
  #f8f9fa  Light grey
  #212529  Dark grey
  #0d6efd  Primary blue
  #198754  Success green
  #dc3545  Danger red
```

**AFTER**:
```
Custom Dark Theme:
  #0a0a0b  ████  Almost black (canvas)
  #141416  ████  Dark grey (cards)
  #ededef  ████  High contrast white (text)

Phase Colors:
  #10b981  ████  Emerald (Analysis)
  #6366f1  ████  Indigo (Planning)
  #8b5cf6  ████  Violet (Solutioning)
  #f59e0b  ████  Amber (Sprint)
  #ef4444  ████  Red (Release)

Regulatory:
  #f97316  ████  Orange (BMAD-MD)
```

### Typography

**BEFORE**:
```
System fonts (generic):
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", ...
```

**AFTER**:
```
Custom stack (distinctive):
  Display: 'JetBrains Mono', monospace    ← Technical authority
  Body:    'Inter', sans-serif            ← Optimal readability
  Code:    'Fira Code', monospace         ← Ligatures for code
```

### Layout Density

**BEFORE**:
```
Low density, lots of whitespace:
  padding: 2rem;
  margin: 1.5rem;
  line-height: 1.8;
```

**AFTER**:
```
High density, optimized spacing:
  padding: 1rem;        (8px grid system)
  margin: 0.5rem;
  line-height: 1.5;
  Compact cards with expandable details
```

---

## 💡 Décisions de Design Clés

### 1. Pourquoi Orange pour Regulatory?

**Alternatives considérées**:
- 🔴 Rouge: Trop "erreur/danger"
- 🟡 Jaune: Difficile à lire sur dark mode
- 🟣 Violet: Déjà utilisé pour "Solutioning"
- 🟠 **Orange**: ✅ Haute visibilité, connotation safety/caution, distinct

### 2. Pourquoi Timeline en Header?

**Alternative**: Sidebar ou hidden dropdown

**Choix**: Header permanent
- ✅ Toujours visible = contexte permanent
- ✅ Horizontal = moins de scroll
- ✅ Première chose que l'utilisateur voit

### 3. Pourquoi 3-Column Session Layout?

**Alternative**: Single column avec tabs

**Choix**: 3-column split
- ✅ Logs en temps réel sans switch de tab
- ✅ Agent context toujours visible
- ✅ Densité d'information pour power users
- ⚠️ Mobile = collapse to tabs

### 4. Pourquoi Dark Mode?

**Alternative**: Light mode ou toggle

**Choix**: Dark by default
- ✅ Esthétique "developer tool" moderne
- ✅ Réduit fatigue oculaire (sessions longues)
- ✅ Contraste élevé pour texte/code
- ✅ Couleurs phase plus impactantes

---

## 🚀 Prochaines Étapes

1. ✅ **Review** ce document
2. ⏳ **Valider** la direction avec stakeholders
3. ⏳ **Implémenter** phase 2 (data model)
4. ⏳ **Intégrer** dashboard (phase 3)
5. ⏳ **Tester** avec utilisateurs réels
6. ⏳ **Itérer** selon feedback

---

**Version**: 2.0.0
**Date**: 2026-02-10
**Status**: ✅ Design approved, ready for implementation
