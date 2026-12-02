## Commands

Run `pnpm typecheck` after EVERY TypeScript change.

Prefer `pnpm exec eslint <changed-file>` over the full `pnpm lint` for your own change — a
repo-wide run also reports pre-existing issues in generated `src/components/ui/` files.

Do not write test files for a fix or feature unless the user asks in that request (Vitest is wired
up in `vite.config.ts`, with only a few specs in `src/lib/`). An FE-only fix is checked end to end
in the browser with the Playwright MCP against the local stack: report what was clicked and seen.
Start the dev server with `unset AI_AGENT CLAUDECODE` first, or the vite console forwarding loops
and the server dies.

## Definition of done

1. `pnpm typecheck` is clean.
2. `pnpm exec eslint <changed-files>` is clean.
3. `pnpm exec prettier --check <changed-files>` is clean (`--write` to fix). Never run `pnpm format`:
   it rewrites every file in the repo, including ones outside the change.
4. Re-read the full `git diff` — no stray `console.log`, temp files, or out-of-scope
   edits.
5. A green typecheck does not prove the feature works: after a PH ticket or a fix, drive the
   affected flow in the browser (Playwright MCP, local stack, `DEMO-*` data) including the error
   path, and report what passed and failed.

## When a bug report arrives

For a PH row or a user-described wrong result: read the report, reproduce it on the local stack, trace the root cause in code, make the smallest fix, verify, then log it. The full six steps are in `be-quanlysanxuat/.claude/rules/project-overrides.md` ("When a bug report arrives"); reproduce with the Playwright MCP, add no tests unless the user asks, and verify with `pnpm typecheck`, `pnpm exec eslint <files>` and the diff. Many "UI shows the wrong value" bugs start in the BE response DTO, so compare the network payload with the screen before editing UI code.

## Review agents

When a coding unit is finished (a feature, a fix touching code, a PH ticket), run these without
waiting to be asked, before the final typecheck and eslint and before any commit:

1. In parallel, on the diff: `pr-review-toolkit:code-simplifier` and `pr-review-toolkit:code-reviewer`. Add `pr-review-toolkit:silent-failure-hunter` when the change touches a `catch` or a
   fallback, `pr-review-toolkit:type-design-analyzer` when it adds or reshapes a type, and
   `pr-review-toolkit:comment-analyzer` when it cleans comments.
2. For a React change, brief the code reviewer on `forms-and-ui.md`, `architecture.md` and hook/effect rules; no
   separate React reviewer exists.
3. `comprehensive-review:security-auditor` when the change touches auth,
   permissions, user input sent to the API, or a server function that calls the backend.

Before a refactor of a whole feature, run `refactoring-specialist` (assessment only: tell it not to edit) on its
folders first, settle the names with the user, then refactor one feature at a time, BE before FE. The agents come
from public sources (see `be-quanlysanxuat/.claude/rules/project-overrides.md`, "After implementing code") and do
not know this project's rules: name `code-style.md` and the "no thin wrappers, no needless split" rule in every
brief. Do not run `/simplify` and a simplifier agent on the same diff.

When a change adds or edits a route, a server function, a permission gate or a status-driven button,
update the matching file in `docs/CODEMAPS/` by hand and refresh its
`Generated:` header. Skip for pure styling edits.

Brief each agent with the changed paths and the ticket. `Explore` and `Plan` inherit the main
model, so pass `model` on every Agent call:

| Tier     | Use for                                                                          |
| -------- | -------------------------------------------------------------------------------- |
| `haiku`  | `Explore`, finding or reading code, running commands and summarizing output      |
| `sonnet` | Implementation, `pr-review-toolkit:*` review agents, `refactoring-specialist` |
| `opus`   | `comprehensive-review:security-auditor` on auth/permissions, root-cause debugging across files |

Reviewers are read-only: fix CRITICAL and HIGH findings, list the rest for the user. Do not apply
a simplifier rewrite that adds abstraction or breaks the rules in this folder. Skip for typo,
comment, doc, and config-only edits. This does not grant permission to commit.

## Decisions

When the work reaches a choice that is the user's to make, ask with `AskUserQuestion` right
then (recommended option first) — don't pick silently and don't end the turn with a "needs
your decision" list. Ask before:

- naming anything new (function, file, component, type): list the proposed names with one line each and
  wait for the user's pick;
- adding a dependency, or bumping one whose release notes or migration guide show a breaking
  change;
- changing user-visible behaviour (e.g. forcing everyone to sign in again), stored data, or the
  API contract;
- any destructive or hard-to-reverse command (`git checkout --`, `git reset`, deletes), or a
  repo-wide one that touches files outside the task;
- choosing between approaches with different trade-offs.

Otherwise take the conventional default and say so. If a tool call is denied, stop that path
and ask — don't retry variants.

## Commits

Conventional Commits, scoped: `type(scope): imperative subject`, lowercase, no trailing
period — e.g. `feat(auth): add email/password login`, `chore(ui): update shadcn
primitives`. Don't commit or push unless asked.
