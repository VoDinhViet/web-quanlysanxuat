# Code style

## Language boundaries

- Domain values are language-neutral in code (`"active"`, not `"Hoạt động"`) and become Vietnamese labels at the display edge through a `Record<Enum, string>` (`orderStatusLabels` in `src/lib/types/*.type.ts`). Domain types carry no presentation data.
- Every user-visible surface is Vietnamese: `<html lang="vi">`, the document `<title>`, the root `notFoundComponent` (`src/routes/__root.tsx`) included.
- Server-function error messages are Vietnamese strings written in each `resolve<Thing>ErrorMessage` switch (see `data-layer.md`).

## Naming

- Name a collection in the plural (`departments`, never `rows`/`data`/`result`), a callback parameter in the singular, a map `<value>By<Key>`, and an id parameter after its entity, callback props included: `onEdit: (revisionId: string) => void`. A component's own `id` prop for one obvious subject may stay `id`.
- No `Row` / `rows` suffix in variables, components or types: name them after the business thing (`materialNeeds`, `EditableBomLine`). Only react-table's `row` and shadcn `TableRow` keep the word. Keep names short: `isActive`, not `departmentActiveStatusValue`.
- `queryOptions` factories: list `<entities>QueryOptions`, one record `<entity>QueryOptions(departmentId)`, dropdown `<entity>OptionsQueryOptions`. The file is `<entity>.options.ts` (`department-options.options.ts` for the dropdown).
- A type nested in another record is `<Entity>Ref = Pick<Entity, …>` with exactly the fields the backend returns there (`DepartmentRef` inside `Position`). An alias that only renames another type (`DepartmentDetail = Department`) is not created.
- A field the backend always returns is required in the domain type (`isActive: boolean`) and needs no `?? true` or `!== false` guard.
- Module-scope constants are `camelCase` (`orderStatusLabels`). `SCREAMING_SNAKE_CASE` is for configuration and infrastructure (`API_BASE_URL`, `HTTP_TIMEOUT_MS`, `SESSION_MAX_AGE_SECONDS`, `MOBILE_BREAKPOINT`, `MAX_*_SIZE_BYTES`, `PERMISSION_CODES`) and for `GENERIC_ERROR_MESSAGE` in each `*.api.ts`. `src/components/ui/` keeps whatever shadcn wrote.

## Simplicity

- Write no comments or doc comments; only tool directives (`biome-ignore`, `@ts-expect-error`) stay.
- Limit `? :`. When it picks between statements or awaits, or spans lines, use `if` with an early return, or `(cond && value) || null`; a one-line ternary in JSX or a template string may stay.
- Introduce an abstraction at its third use. Split components over ~150 lines and functions over ~40 lines or 3 nesting levels.
- Extract a function only when there is a real flow to name. A one-line option or map stays inline, and a function whose body only calls another function (or a library call with one fixed option) gets no name: write `format(parseISO(x, { in: vnZone }), "dd/MM/yyyy")` at the call site, and `.map((x) => ({ value: x.id, label: x.name }))` inline.
- A computed intermediate result keeps its own `const`, one step per line, instead of nesting logic in an object literal, ternary or call argument; readability wins when this pulls against inlining. A constant or variable used 3 times or fewer is inlined, in code you add.
- Logic needed by a second file goes to `src/lib/utils.ts` (time code to `src/lib/time.ts`), or to the feature's `constants/` when it carries domain logic.
- Pick the first construct that fits:

  | Situation                               | Use                                                                          |
  | --------------------------------------- | ---------------------------------------------------------------------------- |
  | One value vs several constants          | `editableStatuses.includes(status)`, a named list                            |
  | Same check inside a loop / large list   | `Set.has()`, with the `Set` built once outside                               |
  | Value → label/config/handler            | Object lookup: `priorityColors[priority]`, `rowActionHandlers[action](id)`   |
  | Nullable value / default                | `?.`, `??`, `??=` (`filters.page ??= 1`)                                     |
  | Any / all / first match in a collection | `.some()` / `.every()` / `.find()`                                           |
  | Transform a collection                  | `.map()` / `.filter()`                                                       |
  | Optional key / item in a literal        | `...(q !== undefined && { q })`, `...(canApprove ? [approveAction] : [])`    |
  | Several business preconditions          | Early return (or throw) per failed guard; the happy path stays unindented    |
  | Branches with several statements        | `switch`                                                                     |

  Details that bite:

  - Type lookups as `Record<Enum, X>` so `tsc` flags a missing key when the enum grows; an open string key uses `Partial<Record<string, X>>` with a fallback (`unitLabels[unit] ?? "Khác"`) or `handlers[action]?.()`. A handler map that closes over component state is built inside the component.
  - `??=` over `||=` for business data, since `||=` also overwrites `0`, `false` and `""`. Use either only on a local object you own, never on props, query data or `useSearch()` results.
  - `.every()` is `true` on an empty array: guard with `items.length > 0 &&` when "no items" must not count as "all done". `q && { q }` drops the key for every falsy value; use `q !== undefined` when `0` or `""` matter.
  - Ranges and compound conditions stay `if`/`else` (`quantity > 100`, `isOwner && draft`); `resolve<Thing>ErrorMessage` stays a `switch` on `errorCode`.

- A numeric `cond` in JSX needs an explicit comparison: `count && <Badge/>` renders a literal `0`, so write `count > 0 && <Badge/>`. For a branch with no else, follow the surrounding file (`&&` and `: null` both appear throughout).
- Fix the cause of a Biome or tsconfig complaint; `biome.json` overrides stay out. A `biome-ignore` with its reason is only for code that is intentional, and is the user's call.
