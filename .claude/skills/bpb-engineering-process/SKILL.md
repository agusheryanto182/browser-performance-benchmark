---
name: bpb-engineering-process
description: >-
  Phased delivery workflow, approval gates, Definition of Done, and the mandatory
  Verification Gate for the browser-performance-benchmark toolkit. Use when starting
  or finishing a phase, claiming any work complete ("done", "ready", "production
  ready"), opening a PR, updating CHANGELOG/docs after a change, or when the user
  mentions phases, approval gates, verification, or this repo's engineering process.
---

# BPB — Engineering Process

This is a production OSS product (core library → bookmarklet → extension → CLI → Playwright → GitHub Action), not a prototype.

Authoritative design: `docs/PHASE_0_ARCHITECTURE_AND_ENGINEERING_DESIGN.md`
Accepted defaults: `docs/decisions/ADR-0001-phase-1-defaults.md`
Phase map + current state: [reference.md](reference.md)

## Absolute rules

1. **One phase at a time.** Never implement multiple roadmap phases in one change.
2. **Approval gates.** Do not start a phase — or change architecture / public API — without explicit user approval.
3. **Phase workflow (never skip a step):**

   ```text
   PLAN → WAIT FOR APPROVAL → IMPLEMENT → WRITE TESTS → RUN TESTS
     → REVIEW → REFACTOR → UPDATE DOCS → WAIT FOR APPROVAL → NEXT PHASE
   ```

4. **No silent architecture or public API changes.** Stop, explain tradeoffs, request approval.
5. **No runtime dependencies** without a new ADR + approval. Dev tooling (`devDependencies`) only is fine — `packages/core` ships zero runtime deps.
6. **Core never imports adapters.** See `bpb-core-architecture` for the dependency direction.
7. If requirements are unclear, **stop and ask**. Do not invent product decisions; prefer ADR-0001 defaults the user already accepted.

## Implementing a phase

1. Read Phase 0 §7 for that phase, plus current `docs/architecture/overview.md` and the latest ADR.
2. Confirm the prior phase is approved/complete (`README.md` status table).
3. Implement **only** that phase's deliverables.
4. Add unit tests; integration tests when wiring modules; a regression test for every bug (`packages/core/tests/regression/`).
5. Run the Verification Gate below. Do not claim completion without it.
6. Update docs (see checklist).
7. Mark the phase complete only when Definition of Done + Verification Gate pass — then **stop and wait** for approval.

## Definition of Done

A phase is NOT complete until all are true:

- Code implemented, in-phase scope only
- Architecture preserved (no forbidden imports, no drift)
- Tests pass; coverage gate met (≥90% on `packages/core/src`)
- Lint + format + JSDoc typecheck pass
- Build passes when adapters/bundles are affected
- Documentation updated; example usage added; manual testing guide updated
- No duplicated logic; JSDoc complete on public APIs
- Verification Gate passed, with a Verification Report

## Verification Gate (mandatory)

Never assume code works, tests pass, or the build succeeds. **Always execute.**

```bash
npm run format:check
npm run lint
npm run typecheck:jsdoc
npm run test:coverage
npm run build            # required when adapters/ or scripts/ changed
```

Convenience aggregates (root `package.json`):

- `npm run check` → format:check + lint + typecheck:jsdoc + test:coverage
- `npm run check:all` → the above **plus** `npm run build`

Focused runs while iterating:

```bash
npx vitest run packages/core
npx vitest run packages/core/tests/unit/bundleAnalyzer.test.js
npx vitest run adapters
```

Coverage thresholds come from `vitest.config.js` (`include: packages/core/src/**/*.js`): 90% lines, branches, functions, statements.

Smoke tests when runtime behavior or public exports change:

```bash
node packages/core/examples/phase1-metadata.mjs   # and the phaseN example for the area touched
npm run bpb -- help
```

Browser-facing behavior follows `docs/guides/manual-testing.md` — update that guide when behavior changes.

## Documentation checklist

Update every applicable file before claiming done:

- `README.md` (status table, scripts, usage)
- `CHANGELOG.md`
- `docs/architecture/overview.md`
- `docs/api/public-api.md` (including `PHASE`, `SCHEMA_VERSION`)
- `packages/core/examples/phaseN-*.mjs`
- `docs/guides/manual-testing.md` and any affected guide
- `docs/PHASE_N_COMPLETION.md` when finishing a phase
- New ADR under `docs/decisions/` for any accepted architecture/API/dependency decision

## Verification Report

Before marking work complete, produce a report containing:

- Commands executed and the result of each
- Failed commands, if any; remaining warnings
- Manual verification performed (Scenario / Expected / Actual)
- Files updated
- Coverage summary
- Build status: pass / fail / skipped (N/A) with the reason
- Gate status: PASSED | FAILED | BLOCKED

## Completion policy

Never call work done, completed, finished, ready, or production ready until the Verification Gate has passed.

If verification cannot be executed (environment limits, missing deps, sandbox), **do not fabricate results**. State which steps could not run and why, which commands the user should run locally, and your confidence based on static analysis alone. Never claim tests, lint, or build passed unless they actually ran.

## PR checklist

- [ ] Scope matches the approved phase only
- [ ] No architecture drift; public APIs unchanged (or ADR added)
- [ ] Tests added; regression test added if fixing a bug
- [ ] Coverage maintained (≥90% on `packages/core/src`)
- [ ] `npm run format:check`, `npm run lint`, `npm run typecheck:jsdoc` pass
- [ ] `npm run build` passes or is correctly N/A
- [ ] README / CHANGELOG / architecture / API docs / examples / manual testing guide updated
- [ ] Verification Gate completed, report included

CI (`.github/workflows/ci.yml`) enforces format, lint, typecheck, coverage, and build — a red CI means the gate did not pass.
