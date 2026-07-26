/**
 * Integration: the engine must disclose what it could not measure.
 * Covers unknown-ratio warnings, the recording window, and HTTP error surfacing.
 */

import { afterEach, describe, expect, it } from 'vitest'

import { createBenchmark } from '../../src/index.js'
import { UNKNOWN_WARNING_RATIO } from '../../src/engine/BenchmarkEngine.js'
import { installPerformanceMock, sampleNavigationEntry } from '../helpers/performanceMock.js'

/** @type {ReturnType<typeof installPerformanceMock>|null} */
let mock = null

afterEach(() => {
  mock?.restore()
  mock = null
})

/**
 * @param {Partial<Record<string, unknown>>} overrides
 */
function resourceEntry(overrides) {
  return {
    entryType: 'resource',
    name: 'https://api.other/app/data',
    initiatorType: 'xmlhttprequest',
    startTime: 100,
    duration: 50,
    transferSize: 0,
    encodedBodySize: 0,
    decodedBodySize: 0,
    fetchStart: 100,
    responseEnd: 150,
    ...overrides,
  }
}

describe('unknown-data warnings', () => {
  it('warns once a majority of rows are unclassifiable, not only at 100%', () => {
    // 3 of 4 resources are opaque cross-origin: 75% >= the 50% threshold, but not all.
    mock = installPerformanceMock({
      navigation: [sampleNavigationEntry()],
      resource: [
        resourceEntry({ name: 'https://api.other/app/a' }),
        resourceEntry({ name: 'https://api.other/app/b' }),
        resourceEntry({ name: 'https://api.other/app/c' }),
        resourceEntry({
          name: 'https://example.test/static/app.js',
          initiatorType: 'script',
          transferSize: 5000,
          encodedBodySize: 4800,
          decodedBodySize: 12000,
          responseStatus: 200,
        }),
      ],
    })

    const bench = createBenchmark()
    bench.start()
    const result = bench.stop()
    const warnings = result.meta.warnings.join('\n')

    expect(UNKNOWN_WARNING_RATIO).toBe(0.5)
    expect(result.cache.counts.unknown).toBe(3)
    expect(result.cache.counts.unknown).toBeLessThan(result.cache.total)
    expect(warnings).toContain('Cache analysis: 3/4 resource(s) classified as unknown')
    // app.js is compressed but exposes no Content-Encoding, so all 4 land in `unknown`.
    expect(warnings).toContain('Compression analysis: encoding unknown for 4/4 resource(s)')
    expect(warnings).toContain('response size unknown for 3/3 API-like resource(s)')
  })

  it('stays quiet when most rows are measurable', () => {
    mock = installPerformanceMock({
      navigation: [sampleNavigationEntry()],
      resource: [
        resourceEntry({
          name: 'https://example.test/api/ok',
          transferSize: 1000,
          encodedBodySize: 900,
          decodedBodySize: 2000,
          responseStatus: 200,
        }),
        resourceEntry({
          name: 'https://example.test/api/also-ok',
          transferSize: 1200,
          encodedBodySize: 1100,
          decodedBodySize: 2400,
          responseStatus: 200,
        }),
        resourceEntry({ name: 'https://api.other/app/opaque' }),
      ],
    })

    const bench = createBenchmark()
    bench.start()
    const warnings = bench.stop().meta.warnings.join('\n')

    expect(warnings).not.toContain('Cache analysis:')
    expect(warnings).not.toContain('Network analysis:')
  })
})

describe('recording window disclosure', () => {
  it('separates buffered page-load resources from the measured window', () => {
    mock = installPerformanceMock({
      navigation: [sampleNavigationEntry()],
      resource: [
        // Already in the buffer when start() runs.
        resourceEntry({ name: 'https://example.test/api/early', startTime: 100 }),
      ],
    })

    const bench = createBenchmark()
    mock.advance(1000)
    bench.start()

    mock.addResource(resourceEntry({ name: 'https://example.test/api/live', startTime: 1200 }))
    mock.advance(500)
    const result = bench.stop()

    expect(result.meta.recording).toEqual({
      startTime: 1000,
      endTime: 1500,
      durationMs: 500,
      resourcesBefore: 1,
      resourcesInside: 1,
      resourcesAfter: 0,
    })
    expect(result.meta.durationMs).toBe(500)
    expect(result.meta.warnings.join('\n')).toContain(
      '1 of 2 resource(s) were already in the Resource Timing buffer before start()',
    )
  })

  it('omits the window when performance.now() is unavailable', () => {
    const originalPerformance = globalThis.performance
    // @ts-expect-error intentional removal
    delete globalThis.performance

    try {
      const bench = createBenchmark()
      bench.start()
      const result = bench.stop()
      expect(result.meta.recording).toBeUndefined()
    } finally {
      globalThis.performance = originalPerformance
    }
  })
})

describe('http errors in a full result', () => {
  it('reports a failed static asset the network section cannot show', () => {
    mock = installPerformanceMock({
      navigation: [sampleNavigationEntry()],
      resource: [
        resourceEntry({
          name: 'https://example.test/favicon/favicon_48x48.png',
          initiatorType: 'img',
          transferSize: 1852,
          encodedBodySize: 1552,
          decodedBodySize: 1552,
          responseStatus: 404,
        }),
        resourceEntry({ name: 'https://example.test/api/ok', responseStatus: 200 }),
      ],
    })

    const bench = createBenchmark()
    bench.start()
    const result = bench.stop()

    // The PNG is not API-like, so it never reaches network.statusCounts.
    expect(result.network.statusCounts['404']).toBeUndefined()
    expect(result.httpErrors.count).toBe(1)
    expect(result.httpErrors.resourceCount).toBe(1)
    expect(result.httpErrors.items[0].name).toContain('favicon_48x48.png')

    const md = bench.generateMarkdown(result)
    expect(md).toContain('## HTTP Errors')
    expect(md).toContain('favicon_48x48.png')
  })
})
