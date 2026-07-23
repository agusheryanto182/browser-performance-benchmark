import { afterEach, describe, expect, it } from 'vitest'

import {
  createBenchmark,
  formatCacheMarkdownSnippet,
  formatCompressionMarkdownSnippet,
  SCHEMA_VERSION,
} from '../../src/index.js'
import { installPerformanceMock, sampleResourceEntry } from '../helpers/performanceMock.js'

describe('cache & compression integration (Phase 6)', () => {
  /** @type {ReturnType<typeof installPerformanceMock>|null} */
  let mock = null

  afterEach(() => {
    mock?.restore()
    mock = null
  })

  it('attaches cache and compression summaries on stop()', () => {
    mock = installPerformanceMock({
      resource: [
        // Network transfer with size ratio implying compression (algorithm unknown).
        sampleResourceEntry({
          name: 'https://example.test/app.js',
          transferSize: 2048,
          encodedBodySize: 2000,
          decodedBodySize: 5000,
          duration: 40,
        }),
        // Cached (zero transfer) with body size — duration suggests disk.
        sampleResourceEntry({
          name: 'https://example.test/vendor.js',
          transferSize: 0,
          encodedBodySize: 900,
          decodedBodySize: 3000,
          duration: 30,
          contentEncoding: 'gzip',
        }),
        // Cross-origin-like zeros → unknown.
        sampleResourceEntry({
          name: 'https://cdn.example/font.woff2',
          transferSize: 0,
          encodedBodySize: 0,
          decodedBodySize: 0,
          duration: 0,
        }),
      ],
    })

    const bench = createBenchmark()
    bench.start()
    const result = bench.stop()

    expect(result.schemaVersion).toBe(SCHEMA_VERSION)
    expect(result.cache.counts.network).toBe(1)
    expect(result.cache.counts.disk).toBe(1)
    expect(result.cache.counts.unknown).toBe(1)
    expect(result.compression.counts.gzip).toBe(1)
    expect(result.compression.counts.unknown).toBeGreaterThanOrEqual(1)

    expect(formatCacheMarkdownSnippet(result.cache)).toMatch(/## Cache/)
    expect(formatCompressionMarkdownSnippet(result.compression)).toMatch(/## Compression/)
  })

  it('embeds cache/compression on SPA navigation segments', () => {
    let now = 1000
    mock = installPerformanceMock({
      resource: [
        sampleResourceEntry({
          name: 'https://example.test/route.js',
          startTime: 1100,
          transferSize: 100,
          encodedBodySize: 90,
          decodedBodySize: 90,
          contentEncoding: 'identity',
        }),
      ],
    })
    // Deterministic window so startTime 1100 falls inside the segment.
    // @ts-expect-error — test mock
    performance.now = () => now

    const bench = createBenchmark()
    bench.start()
    now = 1050
    bench.startNavigation('settings')
    now = 1200
    const segment = bench.stopNavigation()

    expect(segment.cache.counts.network).toBe(1)
    expect(segment.compression.counts.none).toBe(1)

    const result = bench.stop()
    expect(result.navigations[0].cache.total).toBe(1)
  })
})
