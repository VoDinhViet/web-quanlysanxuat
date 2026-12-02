Package manager: pnpm.

## Standard layout

Features are vertical slices under `src/features/<domain>/` (`api/`, `components/`, `constants/`, `hooks/`, `pages/`, `schemas/`); routes in `src/routes/` stay thin.

Every feature follows the `api/` layout (`src/features/orders/api/` is the reference).

A reference resource with several consumers but no single owning feature is an **api-only
feature** (`api/` only): `countries`, `positions`. If one later gets a screen, add
`components/`/`pages/` beside its `api/`.

A feature's `components/` is split by layer, using only the folders the feature needs:
`sections/` (a block of one screen), `composites/`, `primitives/`, `layouts/`; see `ui-kit.md` for
what each layer holds. A small feature may stay flat. Don't restructure a feature unless a change
already touches it.

Domain types live in `src/lib/types/*.type.ts` — one file per domain, holding its types, enums
and label maps together. Features import them via `@/lib/types/<name>.type`; `src/lib` never
imports from `src/features`.

## File naming

- Component and page files are PascalCase, named after their main export (`LoginForm.tsx`,
  `UsersPage.tsx`).
- Everything else is kebab-case: schemas (`users-search.schema.ts`), types, server functions
  (`create-user.api.ts`), options (`orders.options.ts`), hooks (`use-app-form.ts`), lib, routes.
- Suffixes: `.schema.ts` for zod schemas, `.type.ts` for domain types, `.api.ts` for one
  `createServerFn` per file, `.options.ts` for one `queryOptions` factory per file.
- `src/components/ui/` is shadcn-generated and keeps shadcn's kebab-case names.
- Path alias `@/*` resolves to `src/*`.
