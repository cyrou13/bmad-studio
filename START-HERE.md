# 🚀 START HERE — Design System v2.0

## Ce Qui a Changé

✅ **Nouveau Look & Feel** appliqué à tout le projet:
- Dark mode premium (fond presque noir)
- Typographie moderne (JetBrains Mono + Inter)
- Agents regulatory avec **orange glow** (Dr. Régis, Dr. Hana, Dr. Claire, Quentin, SecureMax)
- Couleurs des phases (Analysis→Emerald, Planning→Indigo, etc.)

## Test Immédiat

```bash
npm run dev
```

Visitez **`/projects/[id]/agents`** pour voir les agents regulatory avec le nouveau style orange!

## Fichiers Modifiés

- `src/app/globals.css` — Nouveau thème dark
- `src/types/agent.ts` — Ajouté `isRegulatory` et `phases`
- `src/components/agents/agent-card.tsx` — Style regulatory

## Documentation

- `DESIGN-V2-FINAL.md` — Guide complet (5 min de lecture)
- `DESIGN-V2-NOUVELLE-APPROCHE.md` — Approche détaillée

## Rollback Rapide

Si problème:
```bash
git checkout src/app/globals.css src/types/agent.ts src/components/agents/agent-card.tsx
```

---

**C'est prêt! Lance `npm run dev` et teste.** 🎨
