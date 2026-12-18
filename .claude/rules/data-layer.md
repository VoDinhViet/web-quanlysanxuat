---
paths:
  - "src/features/*/api/**"
  - "src/features/*/hooks/**"
  - "src/routes/**"
  - "src/lib/**"
---

# Data layer

## Server functions: the only trust boundary

`src/features/<domain>/api/server-functions/*.api.ts` holds one `createServerFn` per operation; `api/options/*.options.ts` holds one `queryOptions` factory per file, re-exported from `api/options/index.ts`. A server function used by several features lives in its natural owner (`getBusinessPartnerOptions` in `businessPartners`, read via `@/features/business-partners/api`), or in an api-only feature when none fits.

Pattern (`src/features/orders/api/server-functions/create-order.api.ts`):

```ts
function resolveDoThingErrorMessage(error: unknown): string {
  switch (getApiErrorCode(error)) {
    case "auth.error.invalid_credentials":
      return "Tài khoản hoặc mật khẩu không đúng."
    default:
      return GENERIC_ERROR_MESSAGE
  }
}

export const doThing = createServerFn({ method: "POST" })
  .validator(someZodSchema) // 1. validate input
  .handler(async ({ data }): Promise<void> => {
    // 2. explicit return type
    try {
      // ... call the backend through the shared `http` client
    } catch (error) {
      logHttpError(error, "doThing") // 3. log once, at the catch
      throw new Error(resolveDoThingErrorMessage(error)) // 4. throw a clean message
    }
  })
```

- Success returns the plain data (or nothing). Failure throws `new Error(<hand-written Vietnamese message>)`, which round-trips across the RPC boundary intact. The whole handler body sits in the try/catch.
- The backend's error contract is `ApiErrorResponse` (`src/lib/http.ts`): `errorCode` is `<domain>.error.<reason>`, and `details` (`property`/`code`/`message`) appears on field-level validation errors only.
- Each server function writes its own `resolve<Thing>ErrorMessage` (endpoints return different codes, so there is no shared resolver): a `switch` on `getApiErrorCode(error)` (`src/lib/http.ts`, `undefined` for a non-API error), always a `default`. A resolver that needs more than the code (`details` of a 422, the HTTP status) keeps `axios.isAxiosError<ApiErrorResponse>`. A server function with no known code has no resolver: it throws `new Error(GENERIC_ERROR_MESSAGE)` in the catch. Only server functions read the raw `AxiosError`/`errorCode`; loaders and components never see it, and the UI never shows `error.response?.data.message` or any raw backend/HTTP string.
- A known `errorCode` maps to its own Vietnamese message, never to `GENERIC_ERROR_MESSAGE`. A 422 puts the specific message of the failed field or rule (from `details`) into the toast.
- All calls go through the shared `http` client (`src/lib/http.ts`).
- **Create and update have separate schemas** (`create-x.schema.ts`, `update-x.schema.ts`), each declaring every DTO field directly so the flows evolve independently. Each schema is both the form's `onSubmit` validator and the server function's `.validator()`. Optional fields differ by verb: create uses `emptyToUndefined` (POST: an omitted key means "not provided"); update uses `emptyToNull` or inline number/date variants (PATCH: an omitted key means "leave unchanged", so clearing sends an explicit `null`; check the backend DTO's `nullable: true` fields). `update-x.schema.ts` declares the entity id (`productId: z.uuid()`) as its first field. Models: `src/features/orders/schemas/`, `src/features/business-partners/schemas/`.
- Wire-payload mapping happens in the server function's `.validator()`: a local `.transform()` chained onto the schema makes `data` in `.handler()` wire-ready. File fields (`*FileId`, `attachmentFileIds`) use `resolveApiFileId`/`resolveApiFileIds` (`src/lib/file-field.schema.ts`): `undefined` on create (omit the key), explicit `null` on update. See `src/features/users/api/server-functions/create-user.api.ts` and `update-user.api.ts`.
- Dates use date-fns at the call site, pinned to Vietnam time with `vnZone` (`src/lib/time.ts`), because the DB stores UTC and the server (UTC) and browser (+07:00) would otherwise print different text and break hydration:
  - display `format(parseISO(value, { in: vnZone }), "dd/MM/yyyy")`; date-picker value `"yyyy-MM-dd"`; now `format(new Date(), pattern, { in: vnZone })`; day math with `differenceInCalendarDays`/`startOfDay` on a `TZDate`.
  - `format` throws on an invalid date, so guard a possibly empty value with `isValid(parseISO(value))`.
  - A date-only `yyyy-MM-dd` sent to the API as an instant is `new Date(value).toISOString()` (00:00 UTC, matching the backend `date` columns), not parsed in `vnZone`.
- Numbers use the shared formatters in `src/lib/currency.ts`: `decimalFormatter` (up to 4 decimals) or `factorFormatter` (up to 6: BOM norms, unit factors, exchange rates). Client-side calculations round with `roundDecimal` (`src/lib/utils.ts`), money with `moneyDecimals(currency)`, as the backend does. Only a format with its own options (percent, KB) declares a local `Intl.NumberFormat("vi-VN", ...)` (see `src/features/suppliers/components/sections/SupplierStatCards.tsx`).

## Loaders let errors bubble

- A route `loader` prefetches into the query cache without try/catch. A rejected server function bubbles to the nearest `errorComponent`: the single shared one on `src/routes/(authed)/route.tsx` (Vietnamese error screen plus a "Thử lại" button calling `router.invalidate()`). A per-route `errorComponent` appears only when a route needs different error UI.
- `requireSession` (`src/features/auth/api/guard.ts`) wraps its own session read in try/catch, because an invalid session is a navigation decision (`redirect({to: "/login"})`).

## Mutations

- Every imperative write (login, logout, create/update/delete) is a `useMutation` with the server function (bound via `useServerFn`) as `mutationFn`. Pattern: `const { mutate: create, isPending } = useMutation({...})`, `onError: (error) => toast.error(error.message)` (a `sonner` toast, not an inline `Alert`), pending UI from `isPending`. See `src/features/auth/components/sections/LoginForm.tsx`.
- One `QueryClient`, created in `src/router.tsx`. Freshness has three tiers: 30 s default; reference-option factories (units, businessPartners, operations) set a literal 5–15 min `staleTime`; fast-moving screens (stock in `inventory-products`, floor progress in `production-execution`) use `0`. The 30 s window is safe because every mutation invalidates the feature roots it affects **including other features reading the same data** (posting an inventory issue also invalidates `inventory-requisitions` and `inventory-products`); when adding a mutation, check what else reads what it writes.
- After an entity write: `queryClient.invalidateQueries({ queryKey: [<feature>] })`, not `router.invalidate()` (which re-runs every loader). Login and logout use `router.invalidate()` (a session change is a router concern). Uploads (`src/lib/upload-file.ts`) invalidate nothing: they return a file id plus a display URL into form state; only the id reaches the backend, and every `<img src>`/`<a href>` goes through `resolveFileUrl` (`src/lib/file-url.ts`).

## Reads: React Query with loader prefetch

- Every read has a `queryOptions` factory in `api/options/` (`src/features/orders/api/options/orders.options.ts`), imported inside the feature from `@/features/<domain>/api/options`. Its `queryFn` calls the server function directly (a factory is not a hook, so no `useServerFn`).
- **Query keys**: `[<feature>]` is the root, a bare array literal in each factory's own file (no shared `.keys.ts`), with `[<feature>, "list", search]`, `[<feature>, "stats"]`, `[<feature>, "detail", id]` and reference keys like `[<feature>, "group-options"]` beneath it, so one `invalidateQueries({ queryKey: [<feature>] })` refreshes the feature. An api-only feature nests under `"options"` (`["units", "options"]`, `["operations", "options", q, type]`).
- **Loaders prefetch and return nothing**: `loader: ({context, deps}) => context.queryClient.query({...usersQueryOptions(deps), staleTime: "static"})` (several via `Promise.all`). `staleTime: "static"` is required: it makes the call a read-through (return the cache even when stale, fetch only on a true miss), so navigation never blocks on revalidation while the mounted `useSuspenseQuery` revalidates at the factory's `staleTime`. Without it every loader becomes a blocking refetch after 30 s and remounts the sidebar shell (`(authed)/route.tsx`). Secondary, non-blocking data uses `void context.queryClient.query(<thing>QueryOptions(...)).catch(noop)` (`noop` from `@tanstack/react-query`), deliberately without `staleTime: "static"` so it keeps revalidating. `query()` replaces `ensureQueryData`, `fetchQuery`, `prefetchQuery` and their infinite variants (deprecated).
- **Components read loader-prefetched data with `useSuspenseQuery(<thing>QueryOptions(...))`** (synchronous, no Suspense boundary). Data keyed by a route param (`orderQueryOptions(orderId)`) is read once at the Page and passed down as a prop, since a leaf cannot safely re-derive the id (`useParams` throws on a route without it, such as the shared form on `create`). Fixed-key reference lists (group, country, unit) are read directly by the leaf section that renders the select, not threaded through Page → Form; React Query dedupes by key (`src/features/users/components/sections/CreateUserJobInfoSection.tsx`). A value derived from an entity (a combobox's `initialOption` from `material.partner`) flows down as a prop.
- **Client-interactive reads a loader cannot prefetch** (debounced combobox search, `enabled: open` sheets) use plain `useQuery`, spreading the factory and adding observer-only options. `select` lives at the `useQuery` call site, never in a factory, because `query()` applies `select` and a factory-level one would change what every loader resolves to.
