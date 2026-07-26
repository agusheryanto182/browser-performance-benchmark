/**
 * Phase 7 reporter unit + golden-file tests.
 * Golden files live under __snapshots__/ and must stay stable across runs.
 */

import { describe, expect, it, vi, afterEach } from 'vitest'

import {
  createBenchmark,
  escapeHtml,
  generateHTML,
  generateJSON,
  generateMarkdown,
  generateNotion,
  normalizeReportOptions,
  PHASE,
  PHASE_STATUS,
} from '../../src/index.js'
import { downloadTextFile } from '../../src/browserIo/downloadText.js'
import { UnsupportedEnvironmentError } from '../../src/errors/index.js'
import { createFixtureResult } from '../helpers/fixtureResult.js'
import { installPerformanceMock, sampleNavigationEntry } from '../helpers/performanceMock.js'

describe('package metadata exports used by reporters', () => {
  it('exposes PHASE and PHASE_STATUS', () => {
    expect(typeof PHASE).toBe('number')
    expect(PHASE_STATUS).toMatch(/Phase/i)
  })
})

describe('normalizeReportOptions', () => {
  it('applies defaults', () => {
    expect(normalizeReportOptions()).toEqual({
      title: null,
      includeResources: false,
      includeNavigations: true,
      maxResources: 50,
    })
  })

  it('honors overrides and floors maxResources', () => {
    expect(
      normalizeReportOptions({
        title: ' Custom ',
        includeResources: true,
        includeNavigations: false,
        maxResources: 3.9,
      }),
    ).toEqual({
      title: 'Custom',
      includeResources: true,
      includeNavigations: false,
      maxResources: 3,
    })

    expect(normalizeReportOptions({ title: '   ', maxResources: -1 }).title).toBeNull()
    expect(normalizeReportOptions({ maxResources: 'x' }).maxResources).toBe(50)
  })
})

describe('generateJSON', () => {
  it('pretty-prints by default', () => {
    const result = createFixtureResult()
    const text = generateJSON(result)
    expect(text).toContain('\n')
    expect(JSON.parse(text).schemaVersion).toBe('1.4.0')
  })

  it('supports compact mode and rejects bad input', () => {
    const result = createFixtureResult()
    expect(generateJSON(result, false)).not.toContain('\n  ')
    // @ts-expect-error intentional
    expect(() => generateJSON(null)).toThrow(TypeError)
  })
})

describe('markdown escaping of page-controlled strings', () => {
  it('neutralizes pipes/newlines/backticks in title, warnings, and URLs', () => {
    const result = createFixtureResult()
    result.meta.title = 'X |\n\n## Injected Heading'
    result.meta.warnings = ['bad | warn\n## also injected']
    result.meta.url = 'https://x.test/a?`code`|pipe'
    const md = generateMarkdown(result)

    // No injected block-level heading survives, and the Title row stays intact.
    expect(md).not.toMatch(/\n## Injected Heading/)
    expect(md).not.toMatch(/\n## also injected/)
    // Pipe inside the Title cell is escaped, not a raw column separator.
    expect(md).toContain('X \\| ')
    // Backtick inside the code-spanned URL is stripped so the span can't break out.
    expect(md).not.toContain('`code`')
  })
})

describe('report golden files', () => {
  const result = createFixtureResult()

  it('markdown matches golden snapshot', () => {
    const md = generateMarkdown(result, { title: 'Fixture benchmark' })
    expect(md).toMatchFileSnapshot('./__snapshots__/fixture-report.md')
  })

  it('notion matches golden snapshot', () => {
    const md = generateNotion(result, { title: 'Fixture benchmark' })
    expect(md).toMatchFileSnapshot('./__snapshots__/fixture-report.notion.md')
  })

  it('html matches golden snapshot', () => {
    const html = generateHTML(result, { title: 'Fixture benchmark' })
    expect(html).toMatchFileSnapshot('./__snapshots__/fixture-report.html')
  })

  it('markdown with resources matches golden snapshot', () => {
    const md = generateMarkdown(result, {
      title: 'Fixture benchmark',
      includeResources: true,
      maxResources: 2,
    })
    expect(md).toMatchFileSnapshot('./__snapshots__/fixture-report-with-resources.md')
  })
})

describe('reporters edge cases', () => {
  it('escapeHtml encodes reserved characters and nullish', () => {
    expect(escapeHtml(`<a href="x">'&`)).toBe('&lt;a href=&quot;x&quot;&gt;&#39;&amp;')
    expect(escapeHtml(null)).toBe('')
    expect(escapeHtml(undefined)).toBe('')
  })

  it('derives title from URL or falls back', () => {
    const withUrl = createFixtureResult()
    expect(generateMarkdown(withUrl).split('\n')[0]).toBe(
      '# Performance benchmark — https://example.test/app',
    )

    const noUrl = createFixtureResult()
    delete noUrl.meta.url
    expect(generateMarkdown(noUrl).split('\n')[0]).toBe('# Performance benchmark report')
  })

  it('omits navigations and resources when disabled', () => {
    const result = createFixtureResult()
    const md = generateMarkdown(result, {
      title: 'T',
      includeNavigations: false,
      includeResources: false,
    })
    expect(md).not.toContain('## SPA Navigations')
    expect(md).not.toContain('## Resources')
  })

  it('renders empty analysis placeholders', () => {
    // @ts-expect-error intentional sparse result for coverage
    const sparse = {
      schemaVersion: '1.4.0',
      meta: { createdAt: '2026-07-24T10:00:00.000Z', durationMs: 1, warnings: [] },
      resources: [],
      navigations: [],
    }
    const md = generateMarkdown(sparse, { title: 'Sparse', includeResources: true })
    expect(md).toContain('_No navigation timing available._')
    expect(md).toContain('_No paint timing available._')
    expect(md).toContain('_No bundle analysis available._')
    expect(md).toContain('_No resources collected._')
    expect(md).toContain('_No SPA navigation segments._')

    const html = generateHTML(sparse, {
      title: 'Sparse',
      includeResources: true,
      includeNavigations: true,
    })
    expect(html).toContain('No navigation timing available')
    expect(html).toContain('No paint timing available')
    expect(html).toContain('No bundle analysis available')
    expect(html).toContain('No network analysis available')
    expect(html).toContain('No cache analysis available')
    expect(html).toContain('No compression analysis available')
    expect(html).toContain('No SPA navigation segments')
    expect(html).toContain('No resources collected')
  })

  it('html covers empty largest/slowest and truncated resources', () => {
    const result = createFixtureResult()
    result.bundles.largest = null
    result.network.slowest = null
    result.network.largest = null
    result.navigations = [
      {
        label: '',
        startTime: 0,
        endTime: 1,
        durationMs: 1,
        resources: undefined,
        bundles: result.bundles,
        network: result.network,
        cache: result.cache,
        compression: result.compression,
        warnings: [],
      },
    ]
    result.resources = [
      {
        name: `https://example.test/${'b'.repeat(100)}.js`,
        initiatorType: 'script',
        startTime: 0,
        duration: 1,
        transferSize: 1,
        encodedBodySize: 1,
        decodedBodySize: 1,
        fetchStart: 0,
        responseEnd: 1,
      },
      {
        name: 'https://example.test/short.js',
        initiatorType: 'script',
        startTime: 0,
        duration: 2,
        transferSize: 2,
        encodedBodySize: 2,
        decodedBodySize: 2,
        fetchStart: 0,
        responseEnd: 2,
      },
    ]

    const html = generateHTML(result, {
      title: 'Edges',
      includeResources: true,
      maxResources: 1,
    })
    expect(html).toContain('No JS/CSS bundles detected')
    expect(html).toContain('No API-like requests detected')
    expect(html).toContain('(unlabeled)')
    expect(html).toContain('Showing 1 of 2 resources')
    expect(html).toContain('...')
  })

  it('rejects non-objects', () => {
    // @ts-expect-error intentional
    expect(() => generateMarkdown(undefined)).toThrow(TypeError)
    // @ts-expect-error intentional
    expect(() => generateNotion(42)).toThrow(TypeError)
    // @ts-expect-error intentional
    expect(() => generateHTML('x')).toThrow(TypeError)
  })

  it('truncates long resource names in markdown and notes overflow', () => {
    const result = createFixtureResult()
    result.resources = [
      {
        name: `https://example.test/${'a'.repeat(100)}.js`,
        initiatorType: 'script',
        startTime: 0,
        duration: 1,
        transferSize: 1,
        encodedBodySize: 1,
        decodedBodySize: 1,
        fetchStart: 0,
        responseEnd: 1,
      },
      {
        name: 'https://example.test/two.js',
        initiatorType: 'script',
        startTime: 0,
        duration: 1,
        transferSize: 1,
        encodedBodySize: 1,
        decodedBodySize: 1,
        fetchStart: 0,
        responseEnd: 1,
      },
    ]
    const md = generateMarkdown(result, {
      includeResources: true,
      maxResources: 1,
      title: 'Long',
    })
    expect(md).toContain('...')
    expect(md).toContain('_Showing 1 of 2 resources._')
  })

  it('covers remaining nullish table branches', () => {
    const result = createFixtureResult()
    delete result.meta.userAgent
    delete result.meta.title
    result.meta.warnings = []
    result.resources = [
      {
        name: '',
        initiatorType: undefined,
        startTime: 0,
        duration: undefined,
        transferSize: undefined,
        encodedBodySize: 0,
        decodedBodySize: 0,
        fetchStart: 0,
        responseEnd: 0,
      },
    ]
    result.navigations = [
      {
        label: 'ok',
        startTime: 0,
        endTime: 1,
        durationMs: undefined,
        resources: 'not-an-array',
        bundles: result.bundles,
        network: result.network,
        cache: result.cache,
        compression: result.compression,
        warnings: [],
      },
    ]

    const md = generateMarkdown(result, {
      includeResources: true,
      includeNavigations: true,
      title: 'Nullish fields',
    })
    expect(md).toContain('| Title | _n/a_ |')
    expect(md).toContain('| User agent | _n/a_ |')

    const html = generateHTML(result, {
      includeResources: true,
      includeNavigations: false,
      title: 'Nullish fields',
    })
    expect(html).not.toContain('SPA Navigations')
    expect(html).toContain('<td>n/a</td>')
  })
})

describe('PerformanceBenchmark report methods', () => {
  /** @type {ReturnType<typeof installPerformanceMock>|null} */
  let mock = null

  afterEach(() => {
    mock?.restore()
    mock = null
    vi.restoreAllMocks()
  })

  it('generate* methods use last result', () => {
    mock = installPerformanceMock({ navigation: [sampleNavigationEntry()] })
    const bench = createBenchmark()
    bench.start()
    bench.stop()

    const md = bench.generateMarkdown(undefined, { title: 'From facade' })
    expect(md).toContain('# From facade')
    expect(bench.generateNotion(undefined, { title: 'Notion' })).toContain('Paste this report')
    expect(bench.generateHTML(undefined, { title: 'HTML' })).toContain('<!DOCTYPE html>')
  })

  it('downloadMarkdown/Notion/HTML trigger Blob downloads', () => {
    mock = installPerformanceMock({ navigation: [sampleNavigationEntry()] })
    const createObjectURL = vi.fn(() => 'blob:report')
    const revokeObjectURL = vi.fn()
    vi.stubGlobal('URL', { createObjectURL, revokeObjectURL })
    const click = vi.fn()
    vi.spyOn(document, 'createElement').mockReturnValue(
      /** @type {HTMLAnchorElement} */ ({
        href: '',
        download: '',
        rel: '',
        style: { display: '' },
        click,
      }),
    )
    vi.spyOn(document.body, 'appendChild').mockImplementation((n) => n)
    vi.spyOn(document.body, 'removeChild').mockImplementation((n) => n)

    const bench = createBenchmark()
    bench.start()
    const result = bench.stop()

    bench.downloadMarkdown('a.md', result)
    bench.downloadNotion('b.md', result)
    bench.downloadHTML('c.html', result)

    expect(createObjectURL).toHaveBeenCalledTimes(3)
    expect(click).toHaveBeenCalledTimes(3)
  })

  it('throws when no result for generateMarkdown', () => {
    const bench = createBenchmark()
    expect(() => bench.generateMarkdown()).toThrow(/No benchmark result/)
  })
})

describe('downloadTextFile environment', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('throws when document is missing', () => {
    vi.stubGlobal('document', undefined)
    expect(() => downloadTextFile('a.md', 'x')).toThrow(UnsupportedEnvironmentError)
  })

  it('throws when Blob is missing', () => {
    const originalBlob = globalThis.Blob
    // @ts-expect-error — simulate
    delete globalThis.Blob
    expect(() => downloadTextFile('a.md', 'x')).toThrow(UnsupportedEnvironmentError)
    globalThis.Blob = originalBlob
  })
})
