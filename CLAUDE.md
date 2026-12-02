# CLAUDE.md

Web QLSX — an internal ERP for manufacturing management ("Cơ khí Tiến Huy"). All UI text
is Vietnamese; all code, identifiers, comments, and docs are English.

`docs/CODEMAPS/INDEX.md` is the entry point for tracing a screen: route, page, server function, BE endpoint,
permission and status flow, one file per domain group plus `architecture`, `routes` and the cross-stack
`system-flow`. Read it before opening a domain's code. A codemap is a map and the code is the source of truth:
when they disagree, trust the code and fix the codemap.

Conventions live in `.claude/rules/` and load automatically. UI work also reads `PRODUCT.md` and `DESIGN.md`.
