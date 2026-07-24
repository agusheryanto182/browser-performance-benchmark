# Adapters

Distribution adapters wrap `packages/core` and must not contain collection logic of their own.

| Adapter          | Phase | Status                                           |
| ---------------- | ----- | ------------------------------------------------ |
| `bookmarklet/`   | 9     | Implemented (IIFE + panel)                       |
| `extension/`     | 10    | Implemented (MV3 popup + MAIN-world inject)      |
| `playwright/`    | 11    | Implemented (page-runner + `runBenchmarkForUrl`) |
| `cli/`           | 11    | Implemented (`bpb run` / `bpb compare`)          |
| `github-action/` | 11    | Implemented (composite compare action)           |

See each adapter README and [docs/guides/ci-authenticated.md](../docs/guides/ci-authenticated.md).
