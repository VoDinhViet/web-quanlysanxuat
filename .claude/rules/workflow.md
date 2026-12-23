# Workflow

Conventional Commits with scope, English, lowercase subject, no trailing period: `feat(auth): add email/password login`, no `Co-Authored-By` trailer. Commit and push only when the user orders it in that request.

## Definition of done

1. `pnpm typecheck` is clean; run it after every TypeScript change.
2. `pnpm lint` is clean (`pnpm format` to apply the safe fixes).
3. The full `git diff` is re-read for stray `console.log`, temp files and out-of-scope edits.
4. A green typecheck does not prove the feature works. After a feature, a fix or a PH ticket, drive the affected flow in the browser (Playwright MCP, local stack, `DEMO-*` data), error path included, and report what was clicked, what passed and what failed.

Review the diff with `/mattpocock-skills:code-review` before the final checks and any commit, then `/simplify`; add `/security-review` when the change touches auth, permissions, user input sent to the API, or a server function calling the backend. Fix CRITICAL and HIGH findings and list the rest. Skip for typo, comment, doc and config-only edits.

## When a bug report arrives

Follow "When a bug report arrives" in `../be-quanlysanxuat/.claude/rules/workflow.md`: reproduce on the local stack with the Playwright MCP, trace the root cause in code, make the smallest fix, verify, log. Many "UI shows the wrong value" bugs start in the backend response DTO, so compare the network payload with the screen before editing UI code.

## Decisions

When the work reaches a choice that is the user's, ask with `AskUserQuestion` at that point (recommended option first) instead of picking silently. Ask before:

- naming anything new (function, file, component, type): list the proposed names, one line each;
- adding a dependency, or bumping one whose release notes show a breaking change;
- changing user-visible behaviour (such as forcing everyone to sign in again), stored data or the API contract;
- any destructive or hard-to-reverse command, or a repo-wide one touching files outside the task;
- choosing between approaches with different trade-offs.

Otherwise take the conventional default and say so. After a denied tool call, stop that path and ask.
