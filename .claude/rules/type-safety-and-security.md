# Type safety and security

## Type safety

- Biome flags `any`, `@ts-ignore` and non-null `!`, and enforces `import type`; `@ts-expect-error` is not flagged, so it is left to review. An `as` cast needs a reason the type checker genuinely cannot know.
- Outside `src/components/ui/`, import named exports from `react` (`import { useState } from "react"`).
- `interface` for a named object-shaped public contract meant to be read or extended (a hook's `UseXResult`, `declare`-merged globals); `type` for unions, intersections, mapped types and aliases. When both fit, follow the surrounding code (mostly `type`).
- Declare a named object type above its use instead of inlining it in a generic or parameter: `type StatusBadgeStyle = {...}` then `Record<ProductStatus, StatusBadgeStyle>`; component props are `type FooProps = {...}`.

## Security (non-negotiable)

- Tokens live only in the httpOnly session cookie (`src/lib/session.server.ts`, `getAppSession`), never in localStorage, sessionStorage, React state or props.
- A `VITE_` prefix bundles a variable into the client, so no secret carries it. `SESSION_SECRET` is server-only; `VITE_API_URL` is public by design.
- Every route under `(authed)` is reached through the single `beforeLoad` session guard in `src/routes/(authed)/route.tsx` (`getCurrentSession`, redirect to `/login`); a second parallel auth check is not added.
- Any `redirectTo` passes through `resolveInternalRedirect` (`src/lib/redirect.ts`) to reject open redirects (protocol-relative, absolute, `javascript:`).
- Tokens, passwords and raw HTTP responses are never logged.
