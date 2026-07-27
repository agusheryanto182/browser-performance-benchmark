/**
 * Phase 8 compare unit tests + golden-file Markdown report.
 */

import { describe, expect, it } from 'vitest'

import {
  COMPARISON_SCHEMA_VERSION,
  compare,
  createBenchmark,
  formatComparisonMarkdown,
  InvalidResultError,
  normalizeCompareOptions,
  PHASE,
  PHASE_STATUS,
  SchemaMismatchError,
} from '../../src/index.js'
import { createFixtureResult } from '../helpers/fixtureResult.js'

/**
 * @param {import('../../src/schema/types.js').BenchmarkResult} result
 * @returns {import('../../src/schema/types.js').BenchmarkResult}
 */
function clone(result) {
  return structuredClone(result)
}

describe('package metadata (Phase 11)', () => {
  it('exposes Phase markers and comparison schema', () => {
    expect(PHASE).toBe(11)
    expect(PHASE_STATUS).toMatch(/Phase 11/i)
    expect(COMPARISON_SCHEMA_VERSION).toBe('1.1.0')
  })
})

describe('normalizeCompareOptions', () => {
  it('applies defaults', () => {
    const opts = normalizeCompareOptions({ comparedAt: '2026-07-24T12:00:00.000Z' })
    expect(opts).toEqual({
      absoluteThreshold: 0,
      percentThreshold: 5,
      comparedAt: '2026-07-24T12:00:00.000Z',
    })
  })

  it('clamps invalid thresholds', () => {
    expect(normalizeCompareOptions({ absoluteThreshold: -10 }).absoluteThreshold).toBe(0)
    expect(normalizeCompareOptions({ percentThreshold: 'x' }).percentThreshold).toBe(5)
  })
})

describe('compare()', () => {
  it('detects regressions and improvements on stable keys', () => {
    const before = createFixtureResult()
    const after = clone(before)
    after.paint.firstContentfulPaint = 200
    after.bundles.totals.transferSize = 40000
    after.cache.counts.memory = 5

    const diff = compare(before, after, {
      comparedAt: '2026-07-24T12:00:00.000Z',
      absoluteThreshold: 0,
      percentThreshold: 0,
    })

    expect(diff.schemaVersion).toBe('1.1.0')
    expect(diff.summary.hasRegressions).toBe(true)
    expect(diff.regressions.some((m) => m.key === 'paint.firstContentfulPaint')).toBe(true)
    expect(diff.improvements.some((m) => m.key === 'bundles.totals.transferSize')).toBe(true)
    expect(diff.improvements.some((m) => m.key === 'cache.counts.memory')).toBe(true)

    // The four summary counts account for every metric, including non-comparable ones.
    const { regressionCount, improvementCount, unchangedCount, otherCount } = diff.summary
    expect(regressionCount + improvementCount + unchangedCount + otherCount).toBe(
      diff.metrics.length,
    )
  })

  it('respects percent threshold for small absolute changes', () => {
    const before = createFixtureResult()
    const after = clone(before)
    // +1ms on FCP 110 → ~0.9% — below 5% threshold
    after.paint.firstContentfulPaint = 111

    const diff = compare(before, after, {
      comparedAt: '2026-07-24T12:00:00.000Z',
      absoluteThreshold: 0,
      percentThreshold: 5,
    })

    const fcp = diff.metrics.find((m) => m.key === 'paint.firstContentfulPaint')
    expect(fcp?.status).toBe('unchanged')
  })

  it('diffs resources by URL ignoring order', () => {
    const before = createFixtureResult()
    const after = clone(before)
    after.resources = [
      after.resources[2],
      after.resources[0],
      {
        name: 'https://example.test/api/new',
        initiatorType: 'fetch',
        startTime: 0,
        duration: 10,
        transferSize: 100,
        encodedBodySize: 90,
        decodedBodySize: 200,
        fetchStart: 0,
        responseEnd: 10,
      },
    ]
    // Mutate duration on app.js
    after.resources[1] = {
      ...after.resources[1],
      duration: 80,
      transferSize: 60000,
    }

    const diff = compare(before, after, { comparedAt: '2026-07-24T12:00:00.000Z' })
    expect(diff.resources.added).toEqual(['https://example.test/api/new'])
    expect(diff.resources.removed).toEqual([
      'https://example.test/static/app.css',
      'https://example.test/static/missing.png',
    ])
    expect(diff.resources.changed.some((c) => c.name.includes('app.js'))).toBe(true)
  })

  it('warns when minor schema versions differ but majors match', () => {
    const before = createFixtureResult()
    const after = clone(before)
    after.schemaVersion = '1.3.0'

    const diff = compare(before, after, { comparedAt: '2026-07-24T12:00:00.000Z' })
    expect(diff.meta.warnings.some((w) => /schema versions differ/i.test(w))).toBe(true)
  })

  it('handles missing optional sections as added/removed/unknown', () => {
    const before = createFixtureResult()
    const after = clone(before)
    delete after.paint
    delete before.navigation

    const diff = compare(before, after, {
      comparedAt: '2026-07-24T12:00:00.000Z',
      percentThreshold: 0,
    })

    expect(diff.metrics.find((m) => m.key === 'paint.firstPaint')?.status).toBe('removed')
    expect(diff.metrics.find((m) => m.key === 'navigation.duration')?.status).toBe('added')
  })

  it('covers edge branches for resources and metric statuses', () => {
    const before = createFixtureResult()
    const after = createFixtureResult()
    // Non-array resources → treated as empty
    // @ts-expect-error intentional
    before.resources = null
    before.paint = { firstPaint: null, firstContentfulPaint: null }
    after.paint = { firstPaint: null, firstContentfulPaint: null }

    // Duplicate names — first wins
    after.resources = [
      {
        name: 'https://example.test/dup.js',
        initiatorType: 'script',
        startTime: 0,
        duration: 10,
        transferSize: 100,
        encodedBodySize: 90,
        decodedBodySize: 200,
        fetchStart: 0,
        responseEnd: 10,
      },
      {
        name: 'https://example.test/dup.js',
        initiatorType: 'script',
        startTime: 0,
        duration: 99,
        transferSize: 999,
        encodedBodySize: 90,
        decodedBodySize: 200,
        fetchStart: 0,
        responseEnd: 99,
      },
      {
        name: 'https://example.test/stable.js',
        initiatorType: 'script',
        startTime: 0,
        duration: 5,
        transferSize: 50,
        encodedBodySize: 40,
        decodedBodySize: 80,
        fetchStart: 0,
        responseEnd: 5,
      },
    ]

    // Memory cache decrease → regression for higherIsWorse=false metric
    after.cache.counts.memory = 0
    before.cache.counts.memory = 10

    const diff = compare(before, after, {
      comparedAt: '2026-07-24T12:00:00.000Z',
      percentThreshold: 0,
    })

    expect(diff.resources.added).toContain('https://example.test/dup.js')
    expect(diff.metrics.find((m) => m.key === 'paint.firstPaint')?.status).toBe('unknown')
    expect(diff.metrics.find((m) => m.key === 'cache.counts.memory')?.status).toBe('regression')

    const md = formatComparisonMarkdown(diff, { title: '  Edges  ' })
    expect(md).toContain('# Edges')
    expect(md).toContain('### Added')
  })

  it('formats comparison without warnings/regressions sections when empty', () => {
    const before = createFixtureResult()
    const after = clone(before)
    const diff = compare(before, after, {
      comparedAt: '2026-07-24T12:00:00.000Z',
    })
    const md = formatComparisonMarkdown(diff)
    expect(md).toContain('# Performance comparison')
    expect(md).not.toContain('## Regressions')
    expect(md).not.toContain('### Warnings')
  })

  it('uses default comparedAt when omitted', () => {
    const before = createFixtureResult()
    const after = clone(before)
    const diff = compare(before, after)
    expect(diff.meta.comparedAt).toMatch(/^\d{4}-\d{2}-\d{2}T/)
  })

  it('facade compare + comparison markdown', () => {
    const before = createFixtureResult()
    const after = clone(before)
    after.paint.firstContentfulPaint = 300
    after.schemaVersion = '1.3.0'

    const bench = createBenchmark()
    const diff = bench.compare(before, after, {
      comparedAt: '2026-07-24T12:00:00.000Z',
      percentThreshold: 0,
    })
    expect(diff.summary.hasRegressions).toBe(true)

    const md = bench.generateComparisonMarkdown(before, after, {
      comparedAt: '2026-07-24T12:00:00.000Z',
      percentThreshold: 0,
      title: 'Facade compare',
    })
    expect(md).toContain('# Facade compare')
    expect(md).toContain('## Regressions')
    expect(md).toContain('### Warnings')
  })
})

describe('comparison markdown golden file', () => {
  it('matches snapshot', () => {
    const before = createFixtureResult()
    const after = clone(before)
    after.paint.firstContentfulPaint = 220
    after.bundles.totals.transferSize = 70000
    after.resources = [
      ...after.resources.filter((r) => !r.name.includes('app.css')),
      {
        name: 'https://example.test/api/extra',
        initiatorType: 'fetch',
        startTime: 0,
        duration: 5,
        transferSize: 50,
        encodedBodySize: 40,
        decodedBodySize: 100,
        fetchStart: 0,
        responseEnd: 5,
      },
    ]
    after.resources[0] = { ...after.resources[0], duration: 99, transferSize: 55000 }

    const diff = compare(before, after, {
      comparedAt: '2026-07-24T12:00:00.000Z',
      absoluteThreshold: 0,
      percentThreshold: 0,
    })
    const md = formatComparisonMarkdown(diff, { title: 'Fixture comparison' })
    expect(md).toMatchFileSnapshot('./__snapshots__/fixture-comparison.md')
  })
})

describe('compare input validation', () => {
  it('throws InvalidResultError for bad inputs', () => {
    const good = createFixtureResult()
    // @ts-expect-error intentional
    expect(() => compare(null, good)).toThrow(InvalidResultError)
    // @ts-expect-error intentional
    expect(() => compare(good, { schemaVersion: '1.4.0' })).toThrow(InvalidResultError)

    try {
      // @ts-expect-error intentional
      compare({ schemaVersion: '', meta: {} }, good)
    } catch (error) {
      expect(error).toBeInstanceOf(InvalidResultError)
      expect(/** @type {InvalidResultError} */ (error).path).toBe('before.schemaVersion')
    }
  })

  it('formatComparisonMarkdown rejects bad input', () => {
    // @ts-expect-error intentional
    expect(() => formatComparisonMarkdown(null)).toThrow(TypeError)
  })
})

describe('schema mismatch (unit)', () => {
  it('throws SchemaMismatchError on major mismatch', () => {
    const before = createFixtureResult()
    const after = clone(before)
    after.schemaVersion = '2.0.0'

    expect(() => compare(before, after)).toThrow(SchemaMismatchError)
  })
})
