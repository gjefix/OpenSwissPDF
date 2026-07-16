@AGENTS.md

# OpenSwissPDF

Éditeur PDF gratuit, 100% client-side (aucun upload serveur). Cible : freelances, PME, particuliers.

## Stack

- **Next.js 16** (App Router, Turbopack) · TypeScript strict · Tailwind v4
- **shadcn/ui** (nouveau système Base, pas Radix direct) — composants dans `src/components/ui/`
- **TanStack Query v5** — pour les futures requêtes async
- **next-themes** — toggle dark/light via classe `.dark` sur `<html>`
- **Zustand v5 + immer** — état global de l'éditeur (`useEditorStore`)
- **sonner** — toasts via `toast.success()` / `toast.error()`

## Binaires cassés post-copie

Les `.bin/` symlinks sont corrompus (copie depuis tmp). Utiliser les chemins directs :
```bash
node node_modules/next/dist/bin/next dev
node node_modules/typescript/lib/tsc.js --noEmit
node node_modules/eslint/bin/eslint.js .
```
Les scripts `npm run dev/build/lint/ts` sont déjà configurés pour ça.

## Logique métier PDF

### Bibliothèques
- **pdf-lib** : édition/génération PDF (export final, fusion annotations)
- **pdfjs-dist v6** : rendu/affichage des pages sur `<canvas>`
- **react-signature-canvas** : pad de signature dessinée

### Architecture édition (choix validés)

**Séparation display / données :**
- `pdfjs-dist` rend les pages en canvas (lecture seule, affichage uniquement)
- Les annotations sont stockées en mémoire dans le store Zustand
- À l'export, `pdf-lib` fusionne originalBytes + annotations dans un nouveau PDF

**State management :**
- `useEditorStore` (Zustand + immer) dans `src/lib/pdf/editor-store.ts`
- Champs principaux : `originalBytes`, `annotations[]`, `pageOrder[]`, `deletedPages`, `pageRotations`, `activeTool`

**Format annotations :**
```ts
type Annotation =
  | SignatureAnnotation  // { type:"signature", dataUrl, x, y, width, height, pageIndex }
  | TextAnnotation       // { type:"text", content, fontSize, color, fontFamily, ... }
  | ShapeAnnotation      // { type:"shape", shapeType:"rect"|"circle"|"line", ... }
  | HighlightAnnotation  // { type:"highlight", color, opacity implicite 0.35, ... }
```

**Coordonnées :** système canvas (origine top-left). La conversion pour pdf-lib (origine bottom-left) se fait dans `src/lib/pdf/export.ts` via `y = pageHeight - ann.y - ann.height`.

**pdfjs-dist v6 API :**
```ts
// Render — requiert le canvas explicitement
page.render({ canvasContext: ctx as any, viewport, canvas } as any)
```

## Structure
```
src/
  app/
    layout.tsx         — RootLayout + Providers
    providers.tsx      — QueryClient + ThemeProvider + Toaster
    page.tsx           — Landing page
    editor/page.tsx    — Éditeur PDF
  components/
    ui/                — shadcn/ui components
    theme-toggle.tsx   — Toggle dark/light
  features/
    landing/           — navbar, hero, features, faq, footer
    pdf-editor/
      editor-shell.tsx     — Shell principal (état global + routing tools)
      editor-toolbar.tsx   — Barre d'outils latérale
      pdf-upload-zone.tsx  — Zone upload drag&drop
      pdf-viewer.tsx       — Rendu canvas de la page active
      pdf-page-canvas.tsx  — Canvas pour miniatures
      page-thumbnails.tsx  — Panel miniatures + dnd-kit tri
      annotation-layer.tsx — Overlay interactif (placement + resize + delete)
      signature-pad.tsx    — 3 modes : dessin / frappe / upload
      signature-panel.tsx  — Panneau latéral pour créer une signature
  lib/
    pdf/
      types.ts         — Types Annotation, PdfEditorState, EditorTool
      editor-store.ts  — Zustand store
      export.ts        — pdf-lib fusion + download
    utils.ts           — cn()
```

## Contraintes UX
- Interface single-page (pas de tunnel)
- Toolbar latérale 56px (icônes uniquement, tooltips)
- Feedback sonner après chaque action utilisateur
- Traitement 100% client-side — JAMAIS d'upload serveur
- Responsive mais priorité desktop

## Commandes
```bash
npm run dev      # dev server :3000
npm run build    # build production
npm run ts       # vérification TypeScript
npm run lint     # ESLint
```
