# Fixture benchmark

## Meta

| Field | Value |
| --- | --- |
| Schema | 1.4.0 |
| Created | 2026-07-24T10:00:00.000Z |
| Duration (ms) | 1250 |
| URL | `https://example.test/app` |
| Title | Fixture App |
| User agent | `FixtureAgent/1.0` |
| Resources | 3 |
| SPA navigations | 1 |

### Warnings

- Paint Timing entries were empty.

## Navigation Timing

| Metric | Value |
| --- | ---: |
| Type | navigate |
| Duration | 1100 |
| DOM interactive | 400 |
| DOM content loaded end | 460 |
| DOM complete | 1000 |
| Load event end | 1100 |
| Transfer size | 12000 |

## Paint Timing

| Metric | Value (ms) |
| --- | ---: |
| First Paint | 90 |
| First Contentful Paint | 110 |

## Bundles

| Kind | Count | Transfer | Encoded | Decoded |
| --- | ---: | ---: | ---: | ---: |
| JS | 1 | 50000 | 48000 | 120000 |
| CSS | 1 | 8000 | 7500 | 20000 |
| Total | 2 | 58000 | 55500 | 140000 |

**Largest:** `https://example.test/static/app.js` (js, transfer 50000)

## Network (API-like)

| Metric | Value |
| --- | ---: |
| Count | 1 |
| Fetch | 1 |
| XHR | 0 |
| Other (path heuristic) | 0 |
| Total duration (ms) | 150 |
| Total transfer | 3000 |

**Slowest:** `https://example.test/api/users` (fetch, 150 ms)

**Largest response:** `https://example.test/api/users` (transfer 3000)

## Cache

| Disposition | Count |
| --- | ---: |
| Memory | 0 |
| Disk | 0 |
| Network | 3 |
| Unknown | 0 |
| Total | 3 |

> Best-effort from Resource Timing (deliveryType / transferSize / duration). Cross-origin without Timing-Allow-Origin often yields unknown.

## Compression

| Encoding | Count |
| --- | ---: |
| gzip | 0 |
| brotli | 0 |
| deflate | 0 |
| none | 0 |
| unknown | 3 |
| Total | 3 |

Encoded total: 58300 · Decoded total: 149000

> Best-effort: prefer contentEncoding when present; else compare encoded vs decoded body sizes. Size-only compression kind cannot distinguish gzip vs brotli.

## SPA Navigations

| Label | Duration (ms) | Resources |
| --- | ---: | ---: |
| open-settings | 300 | 1 |

## Resources

| # | Name | Initiator | Duration | Transfer |
| ---: | --- | --- | ---: | ---: |
| 1 | `https://example.test/static/app.js` | script | 40 | 50000 |
| 2 | `https://example.test/static/app.css` | link | 20 | 8000 |

_Showing 2 of 3 resources._
