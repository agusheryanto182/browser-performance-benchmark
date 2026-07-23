# Public API (planned)

Phase 1 does **not** ship benchmark APIs.

Current exports from `browser-performance-benchmark`:

| Export           | Type       | Description                                          |
| ---------------- | ---------- | ---------------------------------------------------- |
| `VERSION`        | `string`   | Package SemVer                                       |
| `PACKAGE_NAME`   | `string`   | Package name                                         |
| `PHASE`          | `number`   | Current implementation phase marker                  |
| `PHASE_STATUS`   | `string`   | Human-readable phase status                          |
| `normalizeLabel` | `function` | Internal-friendly string normalizer (also via utils) |

> Note: `normalizeLabel` is available from `./utils` for tests and future modules.
> The package root currently re-exports metadata only.

## Planned (Phase 2+)

See Phase 0 §6 for full signatures:

- `createBenchmark(options?)`
- `start()` / `stop()`
- `startNavigation()` / `stopNavigation()`
- `compare(before, after)`
- `generateMarkdown` / `generateNotion` / optional `generateHTML`
- JSON download helpers

Do not rely on planned APIs until the corresponding phase lands and is documented in CHANGELOG.
