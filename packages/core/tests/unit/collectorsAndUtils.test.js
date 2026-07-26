import { afterEach, describe, expect, it, vi } from 'vitest'

import { createBenchmark, UnsupportedEnvironmentError } from '../../src/index.js'
import { normalizeResourceEntry } from '../../src/collectors/resourceCollector.js'
import { resolveOptions } from '../../src/utils/options.js'
import { maybeRedactUrl } from '../../src/utils/redactUrl.js'
import { deepFreeze } from '../../src/utils/freeze.js'
import { downloadJsonFile } from '../../src/browserIo/downloadJson.js'
import {
  installPerformanceMock,
  sampleNavigationEntry,
  samplePaintEntries,
  sampleResourceEntry,
} from '../helpers/performanceMock.js'

describe('normalizeResourceEntry', () => {
  it('normalizes fields with defaults', () => {
    const normalized = normalizeResourceEntry(
      {
        name: 'https://cdn.test/a.css',
        initiatorType: 'link',
        startTime: 1,
        duration: 2,
      },
      false,
    )

    expect(normalized.transferSize).toBe(0)
    expect(normalized.initiatorType).toBe('link')
  })
})

describe('resolveOptions', () => {
  it('applies defaults and overrides', () => {
    const opts = resolveOptions({ collectPaint: false }, { resourceBufferSize: 10 })
    expect(opts.collectPaint).toBe(false)
    expect(opts.collectNavigation).toBe(true)
    expect(opts.resourceBufferSize).toBe(10)
  })
})

describe('maybeRedactUrl', () => {
  it('leaves urls untouched when redaction is off', () => {
    expect(maybeRedactUrl('https://a.test/?x=1', false)).toBe('https://a.test/?x=1')
  })

  it('strips query from relative strings', () => {
    expect(maybeRedactUrl('/path?x=1#hash', true)).toBe('/path')
  })
})

describe('deepFreeze', () => {
  it('freezes nested objects', () => {
    const value = deepFreeze({ a: { b: 1 } })
    expect(Object.isFrozen(value)).toBe(true)
    expect(Object.isFrozen(value.a)).toBe(true)
  })
})

describe('downloadJsonFile', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('creates an object URL and clicks an anchor', () => {
    const createObjectURL = vi.fn(() => 'blob:mock')
    const revokeObjectURL = vi.fn()
    vi.stubGlobal('URL', { createObjectURL, revokeObjectURL })

    const click = vi.fn()
    const remove = vi.fn()
    const append = vi.spyOn(document.body, 'appendChild').mockImplementation((node) => node)
    const removeChild = vi.spyOn(document.body, 'removeChild').mockImplementation((node) => {
      remove()
      return node
    })
    const createElement = vi.spyOn(document, 'createElement').mockImplementation(() => {
      return /** @type {HTMLAnchorElement} */ ({
        href: '',
        download: '',
        rel: '',
        style: { display: '' },
        click,
      })
    })

    downloadJsonFile('out.json', '{"ok":true}')

    expect(createObjectURL).toHaveBeenCalled()
    expect(click).toHaveBeenCalled()
    expect(append).toHaveBeenCalled()
    expect(removeChild).toHaveBeenCalled()

    createElement.mockRestore()
  })

  it('throws outside a document environment', () => {
    const originalDocument = globalThis.document
    // @ts-expect-error — simulate missing document
    delete globalThis.document
    expect(() => downloadJsonFile('x.json', '{}')).toThrow(UnsupportedEnvironmentError)
    globalThis.document = originalDocument
  })
})

describe('resource buffer cap', () => {
  /** @type {ReturnType<typeof installPerformanceMock>|null} */
  let mock = null

  afterEach(() => {
    mock?.restore()
    mock = null
  })

  it('keeps only the newest N resources', () => {
    const resources = Array.from({ length: 5 }, (_, i) =>
      sampleResourceEntry({
        name: `https://example.test/file-${i}.js`,
        startTime: i,
      }),
    )

    mock = installPerformanceMock({ resource: resources })
    const bench = createBenchmark({ resourceBufferSize: 3 })
    bench.start()
    const result = bench.stop()

    expect(result.resources).toHaveLength(3)
    expect(result.resources[0].name).toContain('file-2.js')
    expect(result.resources[2].name).toContain('file-4.js')
  })

  it('caps and dedups correctly when query redaction rewrites names', () => {
    // Each entry is ingested multiple times (start buffer read + observer + stop
    // re-flush); dedup and eviction must agree on the redacted key, so no
    // duplicates survive and the buffer stays capped.
    const resources = Array.from({ length: 5 }, (_, i) =>
      sampleResourceEntry({
        name: `https://example.test/api/item?token=secret-${i}`,
        startTime: i,
      }),
    )

    mock = installPerformanceMock({ resource: resources })
    const bench = createBenchmark({ resourceBufferSize: 3, redactQueryParams: true })
    bench.start()
    const result = bench.stop()

    expect(result.resources).toHaveLength(3)
    for (const r of result.resources) {
      expect(r.name).not.toContain('token=')
      expect(r.name).toBe('https://example.test/api/item')
    }
  })
})

describe('missing PerformanceObserver', () => {
  /** @type {ReturnType<typeof installPerformanceMock>|null} */
  let mock = null

  afterEach(() => {
    mock?.restore()
    mock = null
  })

  it('still reads buffered paint and resource entries', () => {
    mock = installPerformanceMock({
      navigation: [sampleNavigationEntry()],
      paint: samplePaintEntries(),
      resource: [sampleResourceEntry()],
      disableObserver: true,
    })

    const bench = createBenchmark()
    bench.start()
    const result = bench.stop()

    expect(result.paint?.firstContentfulPaint).toBe(110)
    expect(result.resources).toHaveLength(1)
  })
})
