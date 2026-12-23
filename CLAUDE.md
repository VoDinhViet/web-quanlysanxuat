# CLAUDE.md

Web QLSX: internal ERP for manufacturing management ("Cơ khí Tiến Huy"), TanStack Start (SSR) + React 19 + Tailwind v4. The backend is the sibling repo `../be-quanlysanxuat`. UI text is Vietnamese; code, identifiers and docs are English; code carries no comments. Workspace-wide rules (commits, remote DBs, tests) are in `../CLAUDE.md`; conventions load from `.claude/rules/`.

UI work reads `PRODUCT.md` (users, purpose) and `DESIGN.md` (the visual system; `src/styles.css` is the source of truth) first.

## Commands that differ from the obvious

- `pnpm typecheck` after every TypeScript change.
- Lint and format are Biome (`biome.json`, no ESLint or Prettier): `pnpm lint` must stay clean, warnings included; `pnpm format` applies the safe fixes. One file: `pnpm exec biome check <files>`.
- Start the dev server (`pnpm dev`, port 3000) after `unset AI_AGENT CLAUDECODE`, otherwise vite's console forwarding loops and the server dies.
- Vitest covers only a few specs in `src/lib/`; single file: `pnpm exec vitest run src/lib/<file>.test.ts`.
- `VITE_API_URL` is baked in at build time and must point at the backend's `PORT`.
