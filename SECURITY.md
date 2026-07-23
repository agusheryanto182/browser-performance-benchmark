# Security Policy

## Supported versions

| Version | Supported                      |
| ------- | ------------------------------ |
| 0.1.x   | Yes (current development line) |

## Reporting a vulnerability

Please **do not** open a public GitHub issue for security vulnerabilities.

Instead, email the maintainer privately:

- Maintainer: Agus Heryanto
- Preferred: open a GitHub Security Advisory on this repository when available, or contact the copyright holder listed in `LICENSE`

Include:

1. Description of the issue
2. Steps to reproduce
3. Affected versions / commit
4. Potential impact
5. Any known mitigations

We aim to acknowledge reports within 7 days and provide a remediation plan as soon as practical.

## Security scope notes

This toolkit may run inside authenticated application sessions (bookmarklet / extension / in-page script).

Reports of particular interest:

- Accidental capture or exfiltration of credentials, tokens, or storage secrets
- Prototype pollution or XSS introduced by report rendering
- Supply-chain risk from unexpected runtime dependencies
