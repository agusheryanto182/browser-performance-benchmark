# Authenticated Applications (preview)

Full guidance arrives with bookmarklet / extension / Playwright phases.

## Design intent

The core library is meant to run **inside the user’s already-authenticated browser session**.

That means:

- Cookies and auth headers are already present
- The library must not ask for or store credentials
- Reports may still include internal URLs — use redaction options when available (Phase 2+)

## Phase 1 status

No in-page runner yet. Use this document as a placeholder for upcoming guides.
