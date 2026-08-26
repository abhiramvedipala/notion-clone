# notion-clone -- A EXACT CLONE TO NOTION APP

Notion-style note-taking app: React + TypeScript + Vite, no backend — data persists to `localStorage`.

## Features
mmckdcmdd

- Sidebar with nested pages (create/delete/collapse sub-pages)
- Block editor: paragraphs, headings, to-dos, bulleted/numbered lists, quotes, code, callouts, dividers
- `/` slash command menu to insert/convert blocks
- Markdown shortcuts (`#`, `-`, `[]`, `>`, `` ``` ``, etc.)
- Drag-and-drop block reordering
- Page icons (emoji picker) and cover images
- Cmd/Ctrl+K search across all pages
- Light/dark theme toggle

## Run it

```bash
npm install
npm run dev
```

## Project structure

- `src/store.ts` — workspace state shape, localStorage persistence, seed data
- `src/components/Editor.tsx` — block editor and keyboard/markdown handling
- `src/components/Sidebar.tsx` — page tree navigation
- `src/lib/blockOptions.ts` — slash-menu options and markdown-shortcut table
- `src/lib/caret.ts` — contenteditable caret helpers

## Self-check

```bash
npx tsx src/lib/blockOptions.test.ts
```
