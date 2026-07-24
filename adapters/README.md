# Adapters

Distribution adapters wrap `packages/core` and must not contain collection logic of their own.

| Adapter          | Phase | Status                                      |
| ---------------- | ----- | ------------------------------------------- |
| `bookmarklet/`   | 9     | Implemented (IIFE + panel)                  |
| `extension/`     | 10    | Implemented (MV3 popup + MAIN-world inject) |
| `playwright/`    | 11    | Planned                                     |
| `cli/`           | 11    | Planned                                     |
| `github-action/` | 11    | Planned                                     |

See [bookmarklet/README.md](./bookmarklet/README.md) and [extension/README.md](./extension/README.md).
