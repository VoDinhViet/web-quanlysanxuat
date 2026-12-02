## Language boundaries

- Domain values are language-neutral in code (`"active"`, not `"Hoạt động"`) and mapped
  to Vietnamese labels at the display edge via a `Record<Enum, string>` — see
  `orderStatusLabels`-style maps in `src/lib/types/*.type.ts` files.
- Server-function error messages are Vietnamese strings written directly in each
  `resolve<Thing>ErrorMessage` switch (see `src/features/auth/api/server-functions/login-with-email-password.api.ts`); never
  surface a raw backend/HTTP error string to the UI.
- "UI text is Vietnamese" covers every user-visible surface, not just feature pages:
  `<html lang="vi">`, the document `<title>`, and the root `notFoundComponent`
  (`src/routes/__root.tsx`) too. Don't leave template-default English in place.

## Naming

- The global naming rule (`~/.claude/rules/kho/naming.md`) applies here: no generic `rows`/`data`/`result`,
  plural collections, singular callback parameters, `<value>By<Key>` maps, entity-named `id` parameters.
  It covers callback props too: `onEdit: (revisionId: string) => void`, not `(id: string) => void`; a
  component's own `id` prop for a single obvious subject may stay `id`.
- Shape words are not prefixes: don't call something `row…` unless it is a table row
  (react-table `row`, `rowByFeatureKey`); a list of departments is `departments`, a prop
  `rows` becomes `departments`. Keep names short: a state of a feature is `isActive`, not
  `departmentActiveStatusValue`.
- `queryOptions` factories: a list is `<entities>QueryOptions` (`departmentsQueryOptions`), one
  record is `<entity>QueryOptions` (`departmentQueryOptions(departmentId)`), a dropdown list is
  `<entity>OptionsQueryOptions` (`departmentOptionsQueryOptions`); the file is
  `<entity>.options.ts` (`department-options.options.ts` for the dropdown one).
- A type nested inside another record is `<Entity>Ref = Pick<Entity, …>` with exactly the
  fields the backend returns there (`DepartmentRef` inside `Position`), never the full type.
  No type aliases that only rename another (`DepartmentDetail = Department`).
- Fields the backend always returns are required in the domain type (`isActive: boolean`); no
  `?? true`, `!== false` or `value &&` guards for a field that cannot be missing.
- Module-scope constants use `camelCase` (`orderStatusLabels`) — same as every label map in `src/lib/types/*.type.ts`.
  `SCREAMING_SNAKE_CASE` is reserved for actual configuration/infrastructure constants
  (`API_BASE_URL`, `HTTP_TIMEOUT_MS`, `SESSION_MAX_AGE_SECONDS`, `MOBILE_BREAKPOINT`,
  `MAX_*_SIZE_BYTES`, `PERMISSION_CODES`) and for `GENERIC_ERROR_MESSAGE` in each
  `*.api.ts`. `src/components/ui/` is shadcn-generated and keeps whatever shadcn wrote.

## Simplicity

- Don't introduce an abstraction until the third use.
- Split components over ~150 lines and functions over ~40 lines or 3 levels of nesting.
- Keep call sites simple and their intent obvious. Split a function only when there is a real flow to
  name; a one-line option or map stays inline, and a function whose body only calls another function (or a
  library call with one fixed option) is not worth a name (`format(parseISO(x, { in: vnZone }), "dd/MM/yyyy")`
  at the call site). Don't build a helper for a trivial map: `.map((x) => ({ value: x.id, label: x.name }))`
  inline.
- A computed intermediate result keeps its own named `const`, one step per line; never stack logic inside
  another expression (object literal, ternary, call argument). When this and inlining pull apart,
  readability wins. A constant or variable used 3 times or fewer is inlined, for code you add.
- Real reusable logic that is needed by a second file goes to `src/lib/utils.ts` (time code to
  `src/lib/time.ts`), or to the feature's `constants/` if it carries domain logic.
- Pick the first construct that fits:

  | Situation                               | Use                                                                                        |
  | --------------------------------------- | ------------------------------------------------------------------------------------------ |
  | One value vs several constants          | `editableStatuses.includes(status)` — a named list, not a chain of `===` checks            |
  | Same check inside a loop / large list   | `Set.has()` — build the `Set` once outside the loop                                        |
  | Value → label/config/handler            | Object lookup: `priorityColors[priority]`, `rowActionHandlers[action](id)`, not a `switch` |
  | Nullable value / default                | `?.`, `??`, `??=` (`filters.page ??= 1`)                                                   |
  | Any / all / first match in a collection | `.some()` / `.every()` / `.find()`, not a `for` loop with a flag and `break`               |
  | Transform a collection                  | `.map()` / `.filter()`, not `push` into a `let` array                                      |
  | Optional key / item in a literal        | `...(q !== undefined && { q })`, `...(canApprove ? [approveAction] : [])`                  |
  | Several business preconditions          | Early return (or throw) per failed guard; happy path stays unindented                      |
  | Branches with several statements        | `switch`                                                                                   |

  Details that bite:

  - Type lookups as `Record<Enum, X>` so `tsc` flags a missing key when the enum grows; for an
    open string key use `Partial<Record<string, X>>` with a fallback (`unitLabels[unit] ?? "Khác"`)
    or `handlers[action]?.()`. Build a handler map inside the component when handlers close over
    its state.
  - Prefer `??=` over `||=` for business data — `||=` also overwrites `0`, `false` and `""`. Use
    either only on a local object you own, never on props, query data or `useSearch()` results.
  - `.every()` is `true` on an empty array — guard with `items.length > 0 &&` when "no items"
    must not count as "all done". Use `.includes()` for a plain value, not `.some((x) => x === v)`.
  - `q && { q }` drops the key for every falsy value; use `q !== undefined` when `0`/`""` matter.
  - Keep `if`/`else` for ranges and compound conditions (`quantity > 100`, `isOwner && draft`).
    `resolve<Thing>ErrorMessage` stays a `switch` on `errorCode` per `data-layer.md`.

- Delete dead code in the same change that makes it dead — don't leave unused drafts
  behind (e.g. an unused component superseded by one in `components/shared/`).
- Conditional JSX with no real "else" branch uses `cond && <JSX />`, not
  `cond ? <JSX /> : null` — the ternary's `: null` is dead weight once there's nothing to put in
  its place. Keep the ternary when there's a genuine second branch to render (`cond ? <A/> : <B/>`)
  or when `cond` isn't already a safe boolean — `count && <Badge/>` renders the literal `0` when
  `count` is `0`; guard with `count > 0 && <Badge/>` (or an explicit ternary) instead.
- No inline `eslint-disable`. Fix the cause instead of adding an eslint or tsconfig override.
