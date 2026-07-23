---
name: browser-perf-engineering
description: >-
  Enforces Phase 0 architecture, phased delivery workflow, Verification Gate,
  testing gates, and Definition of Done for the browser-performance-benchmark
  toolkit. Use when implementing phases, claiming work complete, changing
  core/adapters architecture, adding collectors analyzers reporters compare
  APIs, writing tests/docs, opening PRs, or when the user mentions Phase 0–11,
  approval gates, verification, or this project's engineering process.
---

# Browser Performance Benchmark — Engineering Skill

Authoritative design: `docs/PHASE_0_ARCHITECTURE_AND_ENGINEERING_DESIGN.md`  
Accepted defaults: `docs/decisions/ADR-0001-phase-1-defaults.md`  
Phase map: [reference.md](reference.md)

This is a production OSS product (library → bookmarklet → extension → CLI → Action), not a prototype.

## Absolute rules

1. **One phase at a time.** Never implement multiple roadmap phases in one change.
2. **Approval gates.** Do not start a phase (or change architecture / public API) without explicit user approval.
3. **Phase workflow (never skip):**

```text
PLAN → WAIT FOR APPROVAL → IMPLEMENT → WRITE TESTS → RUN TESTS
  → REVIEW → REFACTOR → UPDATE DOCS → WAIT FOR APPROVAL → NEXT PHASE
```

4. **No silent architecture or public API changes.** STOP, explain tradeoffs, request approval.
5. **No runtime dependencies** without a new ADR + approval. Dev tooling only is fine.
6. **Core never imports adapters.** Dependency direction:

```text
adapters → api → engine → collectors
                   ↘ analyzers / navigation
api → reporters / compare
```

Forbidden: collectors → reporters; core → adapters.

## Stack (locked)

| Choice       | Rule                                                                                                   |
| ------------ | ------------------------------------------------------------------------------------------------------ |
| Language     | Vanilla JS ESM + JSDoc (`checkJs`) — not TypeScript for v1 core                                        |
| Browser APIs | Prefer Performance, PerformanceObserver, Resource/Navigation/Paint Timing, Blob, `URL.createObjectURL` |
| Tests        | Vitest + happy-dom; mock Performance APIs; no real network in unit tests                               |
| Coverage     | ≥90% lines, branches, functions on `packages/core/src`                                                 |
| Package      | `packages/core` named `browser-performance-benchmark`                                                  |
| API style    | `createBenchmark()` factory; throw typed errors; no singleton until Phase 9                            |
| Schema       | Version results with `schemaVersion`                                                                   |

## Module boundaries

| Area                  | Responsibility                                             |
| --------------------- | ---------------------------------------------------------- |
| `api/`                | Public facade only                                         |
| `engine/`             | Lifecycle / state machine                                  |
| `collectors/`         | Raw Performance signals (no business summaries)            |
| `analyzers/`          | Pure derived metrics                                       |
| `navigation/`         | SPA `startNavigation` / `stopNavigation`                   |
| `compare/`            | Pure before/after diffs (Node-safe)                        |
| `reporters/`          | JSON / Markdown / Notion / optional HTML                   |
| `browserIo/`          | Blob downloads only                                        |
| `schema/` / `errors/` | Result shape + typed errors                                |
| `adapters/`           | Phases 9–11 wrappers only — no duplicated collection logic |

Keep modules small and focused (prefer under 200 lines). Prefer pure functions for analyzers, compare, and reporters.

## When implementing a phase

1. Read Phase 0 §7 for that phase + current `docs/architecture/overview.md` + latest ADR.
2. Confirm prior phase is approved/complete.
3. Implement **only** that phase’s deliverables.
4. Add unit tests; integration when wiring; regression test for every bug (`tests/regression/`).
5. Run the Verification Gate (below). Do not claim completion without it.
6. Update: README, CHANGELOG, architecture/API docs, examples, manual testing guide.
7. Mark phase complete only if Definition of Done + Verification Gate pass; then **stop and wait** for approval.

## Definition of Done

A phase is NOT complete until all are true:

- Code implemented (in-phase scope only)
- Architecture preserved
- Tests pass
- Coverage target achieved
- Lint passes
- Documentation updated
- Example usage added
- Manual testing guide written
- No duplicated logic
- JSDoc completed on public APIs
- Verification Gate passed (with Verification Report)

## Security / privacy

- Never capture credentials, passwords, or auth tokens
- Auth story is in-page session (cookies already present)
- URL redaction off by default; document sensitive URLs in reports
- Feature-detect browser APIs; missing → `warnings` + omit section (do not hard-crash)

## If requirements are unclear

STOP and ask. Do not invent product decisions. Prefer ADR-0001 defaults when the user has already accepted them.

## Additional resources

- Phase roadmap + API checklist: [reference.md](reference.md)
- Full design: `docs/PHASE_0_ARCHITECTURE_AND_ENGINEERING_DESIGN.md`
- Living architecture: `docs/architecture/overview.md`
- Public API docs: `docs/api/public-api.md`

====================================================
VERIFICATION GATE (MANDATORY)
====================================================

Before declaring any task, feature, bug fix, refactor, milestone, or phase as complete, you MUST perform a verification pass.

Completion is NOT allowed until all applicable validation steps have been executed.

Never assume code works.

Never assume tests pass.

Never assume the build succeeds.

Always verify.

This gate is mapped to the **current** root `package.json` and `vitest.config.js` in this repo.

---

VALIDATION CHECKLIST
----------------------------------------------------

Execute every applicable command.

At minimum:

Code Quality

- Run lint
- Run formatting checks
- Run static analysis (ESLint is the static analysis step in this repo)
- Run JSDoc type checking when `packages/core/src` or jsconfig-included files changed

Commands (this repo):

```bash
npm run lint
npm run format:check
npm run typecheck:jsdoc
```

Shortcut (format + lint + coverage tests, but **does not** include JSDoc typecheck):

```bash
npm run check
npm run typecheck:jsdoc
```

---

Tests

Run all applicable tests.

Minimum:

```bash
npm test
```

If only the core package changed:

```bash
npx vitest run packages/core
```

If only one module/test file changed:

```bash
npx vitest run packages/core/tests/unit/packageInfo.test.js
```

(Use the real test path under `packages/**/tests/**/*.test.js`. Root `npm test` is `vitest run`; prefer `npx vitest run <path>` for focus.)

---

Coverage

Verify coverage requirements against `vitest.config.js` (include: `packages/core/src/**/*.js`).

```bash
npm run test:coverage
```

Required minimum:

- 90% line coverage
- 90% branch coverage
- 90% function coverage
- 90% statement coverage

---

Build

There is **no** `npm run build` script in early phases (Phase 1–8 core library is plain ESM).

- If no build script exists: record Build as **skipped (N/A)** — do not invent or run a fake build.
- When a real build script is added (expected around bookmarklet/extension phases): run it and require success.

---

Smoke Test

Whenever runtime behavior or public exports change, perform a smoke test and document Scenario / Expected / Actual.

Current project smokes:

```bash
# Phase 1 metadata / export smoke
node packages/core/examples/phase1-metadata.mjs
```

For later phases with browser APIs, follow `docs/guides/manual-testing.md` (and update that guide when behavior changes).

---

Documentation

Verify all required documentation has been updated.

At minimum (when applicable):

- `README.md`
- `CHANGELOG.md`
- `docs/architecture/overview.md`
- `docs/api/public-api.md`
- Examples under `packages/core/examples/`
- `docs/guides/manual-testing.md`
- Phase completion note when finishing a phase (`docs/PHASE_*_COMPLETION.md`)

====================================================
VERIFICATION REPORT
====================================================

Before marking work as complete, produce a Verification Report containing:

- Commands executed
- Result of each command
- Failed commands (if any)
- Remaining warnings
- Manual verification performed
- Files updated
- Coverage summary (if executed)
- Build status: skipped (N/A) or pass/fail when a build script exists
- Gate status: PASSED | FAILED | BLOCKED

====================================================
COMPLETION POLICY
====================================================

Never claim any task is:

- Done
- Completed
- Finished
- Ready
- Production Ready

until the Verification Gate has passed.

If verification cannot be executed because of environment limitations, missing dependencies, unavailable tools, sandbox restrictions, or lack of project access:

DO NOT fabricate successful validation.

Instead, explicitly state:

- Which verification steps could not be executed
- Why they could not be executed
- Which commands the user should run locally
- Your confidence level based on static analysis only

Never state that tests passed unless they were actually executed.

Never state that the build succeeded unless it was actually executed (or correctly mark Build N/A when no build script exists).

Never state that lint passed unless it was actually executed.

====================================================
EXECUTION PREFERENCE
====================================================

Whenever execution tools are available, always validate changes by executing project commands instead of reasoning about them.

Prefer evidence over assumption.

Real execution is always preferred over static analysis.

====================================================
PULL REQUEST CHECKLIST
====================================================

Before considering the work complete, verify the following checklist:

- [ ] Scope matches the approved phase only
- [ ] No architecture drift
- [ ] Public APIs unchanged (or ADR updated)
- [ ] Tests added
- [ ] Regression tests added (if applicable)
- [ ] Coverage maintained (≥90% on `packages/core/src`)
- [ ] Lint passes (`npm run lint`)
- [ ] Format check passes (`npm run format:check`)
- [ ] JSDoc typecheck passes when applicable (`npm run typecheck:jsdoc`)
- [ ] Build passes **or** correctly skipped (N/A — no build script yet)
- [ ] Documentation updated
- [ ] CHANGELOG updated
- [ ] Examples updated
- [ ] Manual testing guide updated
- [ ] Verification Gate completed (report included)

Only after every applicable item has been satisfied may the work be considered complete.
