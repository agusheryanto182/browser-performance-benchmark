# Fixture comparison

## Summary

| Field | Value |
| --- | --- |
| Comparison schema | 1.1.0 |
| Before schema | 1.5.0 |
| After schema | 1.5.0 |
| Regressions | 2 |
| Improvements | 0 |
| Unchanged | 19 |
| Has regressions | yes |
| Absolute threshold | 0 |
| Percent threshold | 0% |

## Metrics

| Key | Before | After | Delta | % | Status |
| --- | ---: | ---: | ---: | ---: | --- |
| `meta.durationMs` | 1250 | 1250 | 0 | 0.0% | unchanged |
| `navigation.responseStart` | 80 | 80 | 0 | 0.0% | unchanged |
| `navigation.duration` | 1100 | 1100 | 0 | 0.0% | unchanged |
| `navigation.domComplete` | 1000 | 1000 | 0 | 0.0% | unchanged |
| `navigation.loadEventEnd` | 1100 | 1100 | 0 | 0.0% | unchanged |
| `navigation.transferSize` | 12000 | 12000 | 0 | 0.0% | unchanged |
| `paint.firstPaint` | 90 | 90 | 0 | 0.0% | unchanged |
| `paint.firstContentfulPaint` | 110 | 220 | 110 | 100.0% | regression |
| `bundles.totals.count` | 2 | 2 | 0 | 0.0% | unchanged |
| `bundles.totals.transferSize` | 58000 | 70000 | 12000 | 20.7% | regression |
| `bundles.js.transferSize` | 50000 | 50000 | 0 | 0.0% | unchanged |
| `bundles.css.transferSize` | 8000 | 8000 | 0 | 0.0% | unchanged |
| `network.count` | 1 | 1 | 0 | 0.0% | unchanged |
| `network.totals.duration` | 150 | 150 | 0 | 0.0% | unchanged |
| `network.totals.transferSize` | 3000 | 3000 | 0 | 0.0% | unchanged |
| `cache.counts.network` | 3 | 3 | 0 | 0.0% | unchanged |
| `cache.counts.unknown` | 1 | 1 | 0 | 0.0% | unchanged |
| `cache.counts.memory` | 0 | 0 | 0 | _n/a_ | unchanged |
| `compression.counts.none` | 0 | 0 | 0 | _n/a_ | unchanged |
| `compression.counts.unknown` | 4 | 4 | 0 | 0.0% | unchanged |
| `resources.count` | 4 | 4 | 0 | 0.0% | unchanged |

## Regressions

- **First Contentful Paint** (`paint.firstContentfulPaint`): 110 → 220 (110, 100.0%)
- **Bundle transfer total** (`bundles.totals.transferSize`): 58000 → 70000 (12000, 20.7%)

## Resources

- Added: 1
- Removed: 1
- Changed: 1

### Added

- `https://example.test/api/extra`

### Removed

- `https://example.test/static/app.css`

### Changed

| Name | Duration Δ | Transfer Δ |
| --- | ---: | ---: |
| `https://example.test/static/app.js` | 59 | 5000 |
