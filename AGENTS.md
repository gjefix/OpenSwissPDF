<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# OpenSwissPDF — Règles agents

## Invariants critiques

1. **Aucun upload serveur** — tout traitement PDF doit se faire côté client (pdfjs-dist + pdf-lib dans le navigateur). Ne jamais créer de route API qui reçoit des bytes PDF.

2. **Binaires npm cassés** — utiliser les chemins directs (voir CLAUDE.md section "Binaires cassés").

3. **pdfjs-dist v6 API** — `page.render()` requiert `canvas` dans les paramètres et `canvasContext as any`. Ne pas chercher à corriger cette friction — c'est la réalité de l'API v6.

4. **Coordonnées annotations** — origine top-left dans le store, conversion bottom-left pour pdf-lib uniquement dans `export.ts`. Ne pas convertir ailleurs.

5. **State via Zustand** — ne pas passer `annotations[]` en props cascade. Utiliser `useEditorStore()` directement dans les composants feuilles.

## Patterns à suivre

- Toasts : `toast.success()` / `toast.error()` de `sonner` — pas de modals pour le feedback d'action
- Nouveaux composants UI : `npx shadcn@latest add <name> --yes`
- IDs uniques : `nanoid()` de la lib `nanoid`
- Glisser-déposer : `@dnd-kit/core` + `@dnd-kit/sortable` (déjà installé)

## À ne pas faire

- Ne pas créer de fichiers `.md` de documentation supplémentaires (tout va dans CLAUDE.md)
- Ne pas utiliser `react-pdf` pour le rendu — on utilise `pdfjs-dist` directement sur canvas
- Ne pas modifier `src/app/layout.tsx` sans raison — la structure Providers est intentionnelle
