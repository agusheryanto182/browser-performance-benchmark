# Authenticated Applications

The core library is meant to run **inside an already-authenticated browser session**.

- Cookies / storage for that origin are already present
- The toolkit never asks for or stores passwords
- Reports may include internal URLs — enable redaction when needed

## In-page (Phases 9–10)

- Bookmarklet / extension run on the page you already logged into
- See [bookmarklet.md](./bookmarklet.md) and [extension.md](./extension.md)

## Automation (Phase 11)

- Capture auth once with Playwright `storageState`
- Reuse `auth.json` for headless `bpb run`
- See [ci-authenticated.md](./ci-authenticated.md)
