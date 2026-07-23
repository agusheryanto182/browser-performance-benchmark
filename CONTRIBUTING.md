# Contributing

Thanks for contributing to **browser-performance-benchmark**.

## Ground rules

1. Read [Phase 0 design](docs/PHASE_0_ARCHITECTURE_AND_ENGINEERING_DESIGN.md) and living [architecture overview](docs/architecture/overview.md).
2. Large design changes need an issue or ADR **before** implementation.
3. Do not implement multiple roadmap phases in one PR.
4. Public API changes require changelog notes and migration docs.
5. Every behavioral change needs tests. Bugs need a regression test.
6. Do not add runtime dependencies without an ADR and maintainer approval.

## Development setup

```bash
npm install
npm run check
```

## Workflow

1. Open an issue (bug, feature, or proposal).
2. Fork / branch from `master` (or the current default branch).
3. Implement the smallest coherent change.
4. Add or update tests and docs.
5. Run `npm run check`.
6. Open a pull request using the template.

## Code standards

- Vanilla JavaScript ES Modules
- JSDoc on public APIs
- Keep modules focused (prefer under 200 lines)
- Prefer pure functions for analyzers, compare, and reporters
- Core must not import adapters

## Testing expectations

- Unit tests for new modules
- Integration tests when wiring modules
- Regression tests for bug fixes
- Coverage gate: ≥90% lines, branches, and functions on `packages/core/src`

## Commit messages

Use clear, imperative subjects focused on **why**:

- `add vitest coverage thresholds for core`
- `fix prettier ignore so docs stay formatted`

## Code of conduct

See [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md).

## Security

See [SECURITY.md](SECURITY.md). Do not report vulnerabilities in public issues.
