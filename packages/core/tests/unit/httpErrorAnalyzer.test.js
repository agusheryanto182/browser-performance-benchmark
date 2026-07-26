import { describe, expect, it } from 'vitest'

import {
  analyzeHttpErrors,
  classifyHttpStatus,
  formatHttpErrorsMarkdownSnippet,
  HTTP_ERROR_MIN_STATUS,
  MAX_LISTED_HTTP_ERRORS,
} from '../../src/analyzers/index.js'

/**
 * @param {Partial<import('../../src/schema/types.js').ResourceEntryNormalized>} overrides
 */
function resource(overrides) {
  return {
    name: 'https://example.test/static/logo.png',
    initiatorType: 'img',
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

describe('classifyHttpStatus', () => {
  it('treats 4xx and 5xx as errors', () => {
    expect(classifyHttpStatus(resource({ responseStatus: 404 }))).toBe('error')
    expect(classifyHttpStatus(resource({ responseStatus: 500 }))).toBe('error')
    expect(classifyHttpStatus(resource({ responseStatus: HTTP_ERROR_MIN_STATUS }))).toBe('error')
  })

  it('treats 2xx and 3xx as ok', () => {
    expect(classifyHttpStatus(resource({ responseStatus: 200 }))).toBe('ok')
    expect(classifyHttpStatus(resource({ responseStatus: 304 }))).toBe('ok')
  })

  it('treats missing or opaque status as unknown, never ok', () => {
    expect(classifyHttpStatus(resource({ responseStatus: undefined }))).toBe('unknown')
    // Opaque cross-origin responses report 0.
    expect(classifyHttpStatus(resource({ responseStatus: 0 }))).toBe('unknown')
    expect(classifyHttpStatus(resource({ responseStatus: Number.NaN }))).toBe('unknown')
    // @ts-expect-error defensive input
    expect(classifyHttpStatus(undefined)).toBe('unknown')
  })
})

describe('analyzeHttpErrors', () => {
  it('surfaces failed static assets that the network analyzer skips', () => {
    const analysis = analyzeHttpErrors([
      resource({
        name: 'https://example.test/api/users',
        initiatorType: 'fetch',
        responseStatus: 200,
      }),
      resource({ name: 'https://example.test/favicon_48x48.png', responseStatus: 404 }),
      resource({
        name: 'https://example.test/api/reports/config',
        initiatorType: 'xmlhttprequest',
        responseStatus: 404,
      }),
      resource({ name: 'https://fonts.example/css', initiatorType: 'css', responseStatus: 0 }),
    ])

    expect(analysis.count).toBe(2)
    // The broken PNG is a plain resource; the failing endpoint is API-like.
    expect(analysis.resourceCount).toBe(1)
    expect(analysis.apiCount).toBe(1)
    expect(analysis.opaqueCount).toBe(1)
    expect(analysis.total).toBe(4)
    expect(analysis.statusCounts).toEqual({ 404: 2 })
    expect(analysis.items.map((item) => item.kind)).toEqual([null, 'xhr'])
  })

  it('returns an empty analysis for empty or invalid input', () => {
    // @ts-expect-error defensive input
    const analysis = analyzeHttpErrors(null)
    expect(analysis).toEqual({
      count: 0,
      apiCount: 0,
      resourceCount: 0,
      opaqueCount: 0,
      total: 0,
      statusCounts: {},
      items: [],
    })
  })
})

describe('formatHttpErrorsMarkdownSnippet', () => {
  it('reports a clean run and still discloses opaque resources', () => {
    const md = formatHttpErrorsMarkdownSnippet(
      analyzeHttpErrors([resource({ responseStatus: 200 }), resource({ responseStatus: 0 })]),
    )
    expect(md).toContain('_No failed responses detected (HTTP status >= 400)._')
    expect(md).toContain('1 of 2 resource(s) expose no HTTP status')
  })

  it('lists failures with status and kind', () => {
    const md = formatHttpErrorsMarkdownSnippet(
      analyzeHttpErrors([resource({ name: 'https://example.test/a.png', responseStatus: 404 })]),
    )
    expect(md).toContain('**1 failed response(s)**')
    expect(md).toContain('| 404 | img | `https://example.test/a.png` |')
  })

  it('truncates long lists instead of dropping them silently', () => {
    const many = Array.from({ length: MAX_LISTED_HTTP_ERRORS + 5 }, (_, index) =>
      resource({ name: `https://example.test/broken-${index}.png`, responseStatus: 500 }),
    )
    const md = formatHttpErrorsMarkdownSnippet(analyzeHttpErrors(many))
    expect(md).toContain(`_Showing ${MAX_LISTED_HTTP_ERRORS} of ${many.length} failed responses._`)
  })

  it('degrades gracefully without analysis', () => {
    // @ts-expect-error intentional
    expect(formatHttpErrorsMarkdownSnippet(null)).toContain('_No HTTP error analysis available._')
  })
})
