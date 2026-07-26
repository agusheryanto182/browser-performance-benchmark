import { describe, expect, it } from 'vitest'

import {
  analyzeNetwork,
  classifyNetworkKind,
  formatNetworkMarkdownSnippet,
  pathLooksLikeApi,
} from '../../src/analyzers/index.js'
import { normalizeResourceEntry } from '../../src/collectors/resourceCollector.js'

/**
 * @param {Partial<import('../../src/schema/types.js').ResourceEntryNormalized>} overrides
 */
function resource(overrides) {
  return {
    name: 'https://example.test/api/users',
    initiatorType: 'fetch',
    startTime: 0,
    duration: 10,
    transferSize: 100,
    encodedBodySize: 90,
    decodedBodySize: 200,
    fetchStart: 0,
    responseEnd: 10,
    ...overrides,
  }
}

describe('pathLooksLikeApi', () => {
  it('matches documented path heuristics', () => {
    expect(pathLooksLikeApi('/api/users')).toBe(true)
    expect(pathLooksLikeApi('/api')).toBe(true)
    expect(pathLooksLikeApi('/graphql')).toBe(true)
    expect(pathLooksLikeApi('/rest/items')).toBe(true)
    expect(pathLooksLikeApi('/v1/orders')).toBe(true)
    expect(pathLooksLikeApi('/assets/app.js')).toBe(false)
  })
})

describe('classifyNetworkKind', () => {
  it('classifies xhr and fetch by initiatorType', () => {
    expect(classifyNetworkKind(resource({ initiatorType: 'xmlhttprequest' }))).toBe('xhr')
    expect(classifyNetworkKind(resource({ initiatorType: 'fetch' }))).toBe('fetch')
  })

  it('classifies path heuristics as other when initiator is generic', () => {
    expect(
      classifyNetworkKind(
        resource({
          name: 'https://example.test/api/orders',
          initiatorType: 'other',
        }),
      ),
    ).toBe('other')
  })

  it('excludes static assets even on api-looking hosts', () => {
    expect(
      classifyNetworkKind(
        resource({
          name: 'https://cdn.test/api/legacy.js',
          initiatorType: 'script',
        }),
      ),
    ).toBeNull()
    expect(
      classifyNetworkKind(
        resource({
          name: 'https://cdn.test/app.css',
          initiatorType: 'link',
        }),
      ),
    ).toBeNull()
  })
})

describe('analyzeNetwork', () => {
  it('computes counts, slowest, largest, and status counts', () => {
    const analysis = analyzeNetwork([
      resource({
        name: 'https://example.test/api/slow',
        initiatorType: 'fetch',
        duration: 500,
        transferSize: 100,
        responseStatus: 200,
      }),
      resource({
        name: 'https://example.test/api/big',
        initiatorType: 'xmlhttprequest',
        duration: 50,
        transferSize: 9000,
        responseStatus: 200,
      }),
      resource({
        name: 'https://example.test/graphql',
        initiatorType: 'other',
        duration: 80,
        transferSize: 0,
      }),
      resource({
        name: 'https://cdn.test/app.js',
        initiatorType: 'script',
        duration: 9999,
        transferSize: 99999,
      }),
    ])

    expect(analysis.count).toBe(3)
    expect(analysis.fetchCount).toBe(1)
    expect(analysis.xhrCount).toBe(1)
    expect(analysis.otherCount).toBe(1)
    expect(analysis.slowest?.name).toContain('/api/slow')
    expect(analysis.largest?.name).toContain('/api/big')
    expect(analysis.statusCounts['200']).toBe(2)
    expect(analysis.unknownStatusCount).toBe(1)
  })

  it('handles empty input', () => {
    const empty = analyzeNetwork([])
    expect(empty.count).toBe(0)
    expect(empty.slowest).toBeNull()
    expect(empty.largest).toBeNull()
    expect(analyzeNetwork(/** @type {any} */ (null)).count).toBe(0)
  })

  it('never picks an unmeasurable response as largest', () => {
    const analysis = analyzeNetwork([
      resource({
        name: 'https://example.test/api/first',
        transferSize: 0,
        encodedBodySize: 0,
        decodedBodySize: 0,
        responseStatus: 200,
      }),
      resource({
        name: 'https://example.test/api/second',
        transferSize: 0,
        encodedBodySize: 0,
        decodedBodySize: 0,
        responseStatus: 200,
      }),
    ])

    // Both report 0 bytes: size is unknown, so there is no honest "largest".
    expect(analysis.unknownSizeCount).toBe(2)
    expect(analysis.largest).toBeNull()
    expect(analysis.slowest).not.toBeNull()
  })

  it('ranks largest among measurable responses only', () => {
    const analysis = analyzeNetwork([
      resource({
        name: 'https://example.test/api/opaque',
        transferSize: 0,
        encodedBodySize: 0,
        decodedBodySize: 0,
      }),
      resource({ name: 'https://example.test/api/small', transferSize: 10 }),
      resource({ name: 'https://example.test/api/large', transferSize: 900 }),
    ])

    expect(analysis.unknownSizeCount).toBe(1)
    expect(analysis.largest?.name).toContain('/api/large')
  })

  it('treats opaque cross-origin status 0 as unknown, not "0"', () => {
    const analysis = analyzeNetwork([
      resource({ name: 'https://cdn.other/api/opaque', responseStatus: 0 }),
      resource({ name: 'https://example.test/api/ok', responseStatus: 200 }),
    ])
    expect(analysis.statusCounts['0']).toBeUndefined()
    expect(analysis.statusCounts.unknown).toBe(1)
    expect(analysis.statusCounts['200']).toBe(1)
    expect(analysis.unknownStatusCount).toBe(1)
  })
})

describe('formatNetworkMarkdownSnippet', () => {
  it('renders summary markdown', () => {
    const md = formatNetworkMarkdownSnippet(
      analyzeNetwork([
        resource({ name: 'https://example.test/api/a', duration: 12, responseStatus: 204 }),
      ]),
    )
    expect(md).toMatch(/## Network/)
    expect(md).toMatch(/Slowest/)
    expect(md).toMatch(/\/api\/a/)
  })

  it('handles null and empty analysis', () => {
    expect(formatNetworkMarkdownSnippet(/** @type {any} */ (null))).toMatch(/No network analysis/)
    expect(formatNetworkMarkdownSnippet(analyzeNetwork([]))).toMatch(/No API-like requests/)
  })

  it('notes unknown HTTP status when present', () => {
    const md = formatNetworkMarkdownSnippet(
      analyzeNetwork([resource({ name: 'https://example.test/api/a', duration: 12 })]),
    )
    expect(md).toMatch(/unknown HTTP status/i)
  })

  it('reports unmeasurable totals as unknown instead of 0', () => {
    const md = formatNetworkMarkdownSnippet(
      analyzeNetwork([
        resource({
          name: 'https://example.test/api/a',
          transferSize: 0,
          encodedBodySize: 0,
          decodedBodySize: 0,
          responseStatus: 200,
        }),
      ]),
    )

    expect(md).toContain('| Total transfer | _unknown_ |')
    expect(md).toContain(
      '_Largest response unavailable: no API request reported a measurable size._',
    )
    expect(md).toContain('1 of 1 API response(s) reported 0 bytes — size unknown, not empty')
    expect(md).not.toContain('**Largest response:**')
  })
})

describe('normalizeResourceEntry responseStatus', () => {
  it('captures numeric responseStatus when present', () => {
    const normalized = normalizeResourceEntry(
      {
        name: 'https://example.test/api',
        initiatorType: 'fetch',
        responseStatus: 201,
      },
      false,
    )
    expect(normalized.responseStatus).toBe(201)
  })

  it('omits invalid responseStatus', () => {
    const normalized = normalizeResourceEntry(
      {
        name: 'https://example.test/api',
        initiatorType: 'fetch',
        responseStatus: 'nope',
      },
      false,
    )
    expect(normalized.responseStatus).toBeUndefined()
  })
})
