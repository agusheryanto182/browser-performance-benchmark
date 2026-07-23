import { describe, expect, it } from 'vitest'

import { analyzeCompression, classifyCompression } from '../../src/analyzers/compressionAnalyzer.js'
import { formatCompressionMarkdownSnippet } from '../../src/analyzers/formatCompressionMarkdown.js'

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

describe('classifyCompression', () => {
  it('prefers explicit contentEncoding', () => {
    expect(classifyCompression(resource({ contentEncoding: 'gzip' }))).toBe('gzip')
    expect(classifyCompression(resource({ contentEncoding: 'br' }))).toBe('brotli')
    expect(classifyCompression(resource({ contentEncoding: 'brotli' }))).toBe('brotli')
    expect(classifyCompression(resource({ contentEncoding: 'deflate' }))).toBe('deflate')
    expect(classifyCompression(resource({ contentEncoding: 'identity' }))).toBe('none')
    expect(classifyCompression(resource({ contentEncoding: 'zstd' }))).toBe('unknown')
  })

  it('infers none when encoded >= decoded', () => {
    expect(classifyCompression(resource({ encodedBodySize: 1000, decodedBodySize: 1000 }))).toBe(
      'none',
    )
    expect(classifyCompression(resource({ encodedBodySize: 1200, decodedBodySize: 1000 }))).toBe(
      'none',
    )
  })

  it('returns unknown when compressed but algorithm unknown', () => {
    expect(classifyCompression(resource({ encodedBodySize: 400, decodedBodySize: 1200 }))).toBe(
      'unknown',
    )
  })

  it('returns unknown when sizes are missing', () => {
    expect(classifyCompression(resource())).toBe('unknown')
  })
})

describe('analyzeCompression', () => {
  it('aggregates counts and size totals', () => {
    const analysis = analyzeCompression([
      resource({ contentEncoding: 'gzip', encodedBodySize: 100, decodedBodySize: 300 }),
      resource({ contentEncoding: 'br', encodedBodySize: 50, decodedBodySize: 200 }),
      resource({ encodedBodySize: 80, decodedBodySize: 80 }),
      resource(),
    ])

    expect(analysis.total).toBe(4)
    expect(analysis.counts.gzip).toBe(1)
    expect(analysis.counts.brotli).toBe(1)
    expect(analysis.counts.none).toBe(1)
    expect(analysis.counts.unknown).toBe(1)
    expect(analysis.encodedBodySizeTotal).toBe(230)
    expect(analysis.decodedBodySizeTotal).toBe(580)
    expect(analysis.heuristic).toMatch(/contentEncoding/)
  })

  it('handles empty input', () => {
    expect(analyzeCompression([]).total).toBe(0)
    expect(analyzeCompression(/** @type {any} */ (null)).total).toBe(0)
  })

  it('formats a markdown snippet', () => {
    const md = formatCompressionMarkdownSnippet(analyzeCompression([]))
    expect(md).toMatch(/## Compression/)
    expect(md).toMatch(/brotli/)
    expect(formatCompressionMarkdownSnippet(/** @type {any} */ (null))).toMatch(
      /No compression analysis/,
    )
  })
})
