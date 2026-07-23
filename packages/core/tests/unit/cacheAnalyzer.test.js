import { describe, expect, it } from 'vitest'

import {
  analyzeCache,
  classifyCacheDisposition,
  MEMORY_CACHE_MAX_MS,
} from '../../src/analyzers/cacheAnalyzer.js'
import { formatCacheMarkdownSnippet } from '../../src/analyzers/formatCacheMarkdown.js'

/**
 * @param {Partial<import('../../src/schema/types.js').ResourceEntryNormalized>} [overrides]
 */
function resource(overrides = {}) {
  return {
    name: 'https://example.test/a.js',
    initiatorType: 'script',
    startTime: 0,
    duration: 20,
    transferSize: 0,
    encodedBodySize: 0,
    decodedBodySize: 0,
    fetchStart: 0,
    responseEnd: 20,
    ...overrides,
  }
}

describe('classifyCacheDisposition', () => {
  it('uses deliveryType=cache with duration threshold', () => {
    expect(
      classifyCacheDisposition(
        resource({ deliveryType: 'cache', duration: MEMORY_CACHE_MAX_MS, encodedBodySize: 100 }),
      ),
    ).toBe('memory')
    expect(
      classifyCacheDisposition(
        resource({
          deliveryType: 'cache',
          duration: MEMORY_CACHE_MAX_MS + 1,
          encodedBodySize: 100,
        }),
      ),
    ).toBe('disk')
  })

  it('classifies network when transferSize > 0', () => {
    expect(classifyCacheDisposition(resource({ transferSize: 500, encodedBodySize: 400 }))).toBe(
      'network',
    )
  })

  it('classifies memory/disk when transferSize is 0 but body size exists', () => {
    expect(
      classifyCacheDisposition(
        resource({ transferSize: 0, encodedBodySize: 200, duration: MEMORY_CACHE_MAX_MS }),
      ),
    ).toBe('memory')
    expect(
      classifyCacheDisposition(
        resource({
          transferSize: 0,
          decodedBodySize: 200,
          duration: MEMORY_CACHE_MAX_MS + 10,
        }),
      ),
    ).toBe('disk')
  })

  it('returns unknown when sizes are unavailable', () => {
    expect(classifyCacheDisposition(resource())).toBe('unknown')
  })
})

describe('analyzeCache', () => {
  it('aggregates disposition counts', () => {
    const analysis = analyzeCache([
      resource({ transferSize: 100, encodedBodySize: 90 }),
      resource({ transferSize: 0, encodedBodySize: 50, duration: 1 }),
      resource({ transferSize: 0, encodedBodySize: 50, duration: 40 }),
      resource(),
    ])

    expect(analysis.total).toBe(4)
    expect(analysis.counts.network).toBe(1)
    expect(analysis.counts.memory).toBe(1)
    expect(analysis.counts.disk).toBe(1)
    expect(analysis.counts.unknown).toBe(1)
    expect(analysis.heuristic).toMatch(/Best-effort/)
  })

  it('handles empty input', () => {
    expect(analyzeCache([]).total).toBe(0)
    expect(analyzeCache(/** @type {any} */ (null)).total).toBe(0)
  })

  it('formats a markdown snippet', () => {
    const md = formatCacheMarkdownSnippet(analyzeCache([]))
    expect(md).toMatch(/## Cache/)
    expect(md).toMatch(/Unknown/)
    expect(formatCacheMarkdownSnippet(/** @type {any} */ (null))).toMatch(/No cache analysis/)
  })
})
