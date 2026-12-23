---
paths:
  - "src/components/**"
  - "src/features/*/components/**"
---

# UI kit

> **Shared components own the shell**: layout, spacing, state machine, markup, the _shape_ of query/mutation plumbing.
> **The domain owns the content**: columns, Vietnamese labels, status→tone maps, query keys, business gates.

Test before writing a component: remove the entity name from the file. Nothing specific left → `src/components/shared/`; real lifecycle or business logic left → it stays in the feature.

Every component, shared or in a feature, belongs to exactly one layer: `layouts/` (contains other sections), `sections/` (a page region, usually owning query or form state), `composites/` (primitives assembled into a reusable unit with no fixed region), `primitives/` (everything else).

## Adding to the kit

1. Search `src/components/shared/{layouts,sections,composites,primitives}/` for the shape first; another feature that needs an existing component imports it, never rewrites it.
2. Ship a new shared component in the same commit as one real migration that proves it; no file lands unused. Existing feature components stay where they are unless the user asks to migrate them.
3. Naming a new shared component is the user's call: ask before adding one.
4. When 2+ copies differ in **structure** (not just class values), merge the similar part and leave the divergent part, or ask; variant-prop piles are the failure to avoid.
5. An `as` cast that comes from splitting a component is acceptable when it already existed in the original (`Number(key) as PageSize` in `Pagination`).

## Component notes

- `Pagination` is purely presentational and does not patch the route. List pages with `page`/`limit` in the URL bind it through `useRoutePagination` (`src/hooks/use-route-pagination.ts`); local state (a picker in a wizard) binds `onPageChange={setPage}`.
- `JobOperationReportDialog` is one instance writing one entity (`production_job_operations`) through one mutation, rendered by two screens. Its data layer stays in `production-jobs`; the shared UI calls back through `@/features/production-jobs/api`.
- `PdfExportActions` serves 8 detail screens; `OrderExportActions` stays separate.
- `PageShell` adds the "Bảng điều khiển" breadcrumb itself, so `breadcrumbs` holds only the crumbs after it. `WizardStepsTabs` draws only `TabsList`/`TabsTrigger`; the `Tabs` root and `TabsContent` stay in the form.

## Deliberately NOT abstracted

Each feature builds these itself. Most were tried as shared components and reverted.

- **`build*Timeline`**: each carries its own lifecycle rules; only the display shell (`TimelineCard`) is shared.
- **Confirm and reason dialogs** (`AlertDialog`/`Dialog` + `useState(open)` + `useMutation`): `ConfirmActionDialog`/`ReasonDialog` were merged once, then reverted.
- **Status badge** (`<Badge>` + dot): `StatusBadge` was tried and reverted. `Record<XStatus, BadgeStyle>` lives in the feature, because deciding which status is "warning" or "destructive" is a product decision.
- **Detail header and info-card shells** (back link + code + badge + meta grid): `DetailHeader`/`SectionCard`/`InfoFields` were tried and reverted; `MetaField`/`InfoRow` are private functions at the end of the file.
- **`*TableColumns`, `TableEmpty` content**: columns, Vietnamese labels, icon and title live in the feature.
- **`DataTable`, `TableFilterBar`/`FilterSelect`, `useFilterSearchTerm`**: each had one caller and was dropped; every table or filter bar builds its own `Table`/`flexRender`, `Select`, `useState` + `useDebounceCallback`.
- **`resetFilters`/`handleXChange`**: closures writing `navigate({search})` keep the route's search-schema type; a shared signature forces an `as` cast at every call site.
- **Row-action and Back-button `<Link to params>`**: extracting it loses route-param type checking, so it stays a slot at the call site.
- **`reject-*.schema.ts`**: it is the server function's `.validator()` (trust boundary) and is not folded into a shared schema.
- **`*StatCards.tsx`** (`orders`, `iqc`, `suppliers`, `manage`, `outbound-orders`, `production-jobs`): layouts and secondary lines differ enough that one component would need more variant props than any other kit component. Only the 3 horizontal-layout files, without `orders`, are merge candidates.
- **`StatusLegend` as `dl`/`dt`/`dd`** (`OrderStatusLegend`, `PurchaseOrderLegend`, ...) and **`StatusNotice` as shadcn `Alert`** (`orders`, `outbound-orders`): not yet unified with the kit versions (`ul`/`li` + badge slot; hand-rolled div). Unify when that feature migrates; the icon package also differs (`@solar-icons/react` vs `lucide-react`).

## UI guardrails

- A new control copies its neighbours on the same screen (button style, row layout, text size). An error sits next to what failed (below an image, not over it), and a toast only says what the screen cannot show.
- Check new UI in a visible browser window against the screen around it.
- Semantic tone tokens (`bg-warning-soft text-warning-ink`, `Badge variant`) instead of raw palette colours; `text-xs`/`text-sm` only; `rounded-lg` cards.
- Compose classes with `cn()` (`src/lib/utils.ts`), passing the class string straight in.
- Icon-only buttons carry `aria-label`; invalid inputs carry `aria-invalid`; every `<button>` inside a `<form>` has an explicit `type`.
