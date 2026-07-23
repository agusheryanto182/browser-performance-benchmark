import { describe, expect, it } from 'vitest'

import {
  analyzeBundles,
  classifyBundleKind,
  formatBundlesMarkdownSnippet,
  readSize,
} from '../../src/analyzers/index.js'

describe('classifyBundleKind', () => {
  it('classifies scripts and js extensions as js', () => {
    expect(classifyBundleKind({ name: 'https://a.test/app.js', initiatorType: 'script' })).toBe(
      'js',
    )
    expect(classifyBundleKind({ name: '/vendor.mjs', initiatorType: 'other' })).toBe('js')
  })

  it('classifies css and link stylesheets as css', () => {
    expect(classifyBundleKind({ name: 'https://a.test/app.css', initiatorType: 'link' })).toBe(
      'css',
    )
    expect(classifyBundleKind({ name: '/theme.css', initiatorType: 'css' })).toBe('css')
  })

  it('ignores non-bundle resources', () => {
    expect(classifyBundleKind({ name: 'https://a.test/api', initiatorType: 'fetch' })).toBeNull()
    expect(classifyBundleKind({ name: '/logo.png', initiatorType: 'img' })).toBeNull()
  })
})

describe('readSize', () => {
  it('treats missing and non-positive values as 0', () => {
    expect(readSize(undefined)).toBe(0)
    expect(readSize(null)).toBe(0)
    expect(readSize(0)).toBe(0)
    expect(readSize(-1)).toBe(0)
    expect(readSize(12)).toBe(12)
  })
})

describe('analyzeBundles', () => {
  it('aggregates js/css totals and picks the largest by transfer size', () => {
    const analysis = analyzeBundles([
      {
        name: 'https://cdn.test/small.js',
        initiatorType: 'script',
        startTime: 1,
        duration: 1,
        transferSize: 100,
        encodedBodySize: 90,
        decodedBodySize: 200,
        fetchStart: 1,
        responseEnd: 2,
      },
      {
        name: 'https://cdn.test/big.js',
        initiatorType: 'script',
        startTime: 2,
        duration: 2,
        transferSize: 5000,
        encodedBodySize: 4800,
        decodedBodySize: 12000,
        fetchStart: 2,
        responseEnd: 4,
      },
      {
        name: 'https://cdn.test/app.css',
        initiatorType: 'link',
        startTime: 3,
        duration: 1,
        transferSize: 800,
        encodedBodySize: 700,
        decodedBodySize: 2000,
        fetchStart: 3,
        responseEnd: 4,
      },
      {
        name: 'https://cdn.test/api',
        initiatorType: 'fetch',
        startTime: 4,
        duration: 1,
        transferSize: 99999,
        encodedBodySize: 99999,
        decodedBodySize: 99999,
        fetchStart: 4,
        responseEnd: 5,
      },
    ])

    expect(analysis.js.count).toBe(2)
    expect(analysis.css.count).toBe(1)
    expect(analysis.totals.count).toBe(3)
    expect(analysis.totals.transferSize).toBe(100 + 5000 + 800)
    expect(analysis.largest?.name).toContain('big.js')
    expect(analysis.largest?.kind).toBe('js')
    expect(analysis.unknownSizeCount).toBe(0)
  })

  it('handles missing sizes and empty input', () => {
    expect(analyzeBundles([]).totals.count).toBe(0)
    expect(analyzeBundles(/** @type {any} */ (null)).totals.count).toBe(0)

    const analysis = analyzeBundles([
      {
        name: 'https://other.test/cross-origin.js',
        initiatorType: 'script',
        startTime: 1,
        duration: 1,
        transferSize: 0,
        encodedBodySize: 0,
        decodedBodySize: 0,
        fetchStart: 1,
        responseEnd: 2,
      },
    ])

    expect(analysis.js.count).toBe(1)
    expect(analysis.unknownSizeCount).toBe(1)
    expect(analysis.largest?.name).toContain('cross-origin.js')
  })

  it('ranks by encoded/decoded when transfer is zero', () => {
    const analysis = analyzeBundles([
      {
        name: '/a.js',
        initiatorType: 'script',
        startTime: 0,
        duration: 0,
        transferSize: 0,
        encodedBodySize: 10,
        decodedBodySize: 100,
        fetchStart: 0,
        responseEnd: 0,
      },
      {
        name: '/b.js',
        initiatorType: 'script',
        startTime: 0,
        duration: 0,
        transferSize: 0,
        encodedBodySize: 50,
        decodedBodySize: 50,
        fetchStart: 0,
        responseEnd: 0,
      },
    ])

    expect(analysis.largest?.name).toBe('/b.js')
  })
})

describe('formatBundlesMarkdownSnippet', () => {
  it('renders a markdown table and largest line', () => {
    const md = formatBundlesMarkdownSnippet(
      analyzeBundles([
        {
          name: '/app.js',
          initiatorType: 'script',
          startTime: 0,
          duration: 0,
          transferSize: 10,
          encodedBodySize: 10,
          decodedBodySize: 10,
          fetchStart: 0,
          responseEnd: 0,
        },
      ]),
    )

    expect(md).toMatch(/## Bundles/)
    expect(md).toMatch(/\| JS \| 1 \|/)
    expect(md).toMatch(/Largest/)
    expect(md).toMatch(/app\.js/)
  })

  it('handles empty analysis', () => {
    const md = formatBundlesMarkdownSnippet(analyzeBundles([]))
    expect(md).toMatch(/No JS\/CSS bundles detected/)
  })

  it('handles null input', () => {
    expect(formatBundlesMarkdownSnippet(/** @type {any} */ (null))).toMatch(/No bundle analysis/)
  })
})
