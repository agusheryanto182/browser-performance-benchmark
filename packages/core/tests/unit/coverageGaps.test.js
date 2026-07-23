import { afterEach, describe, expect, it, vi } from 'vitest'

import { createBenchmark } from '../../src/index.js'
import { collectNavigationTiming } from '../../src/collectors/navigationCollector.js'
import { createPaintCollector } from '../../src/collectors/paintCollector.js'
import {
  createResourceCollector,
  normalizeResourceEntry,
} from '../../src/collectors/resourceCollector.js'
import { normalizeLabel } from '../../src/utils/normalizeLabel.js'
import {
  getSupportedEntryTypes,
  hasPerformance,
  hasPerformanceObserver,
  supportsEntryType,
} from '../../src/utils/featureDetect.js'
import { readTimingNumber, readTimingString } from '../../src/utils/timingFields.js'
import { buildBenchmarkResult } from '../../src/schema/buildResult.js'
import { deepFreeze } from '../../src/utils/freeze.js'
import { downloadJsonFile } from '../../src/browserIo/downloadJson.js'
import { UnsupportedEnvironmentError } from '../../src/errors/index.js'
import {
  installPerformanceMock,
  sampleNavigationEntry,
  samplePaintEntries,
  sampleResourceEntry,
} from '../helpers/performanceMock.js'

describe('normalizeLabel', () => {
  it('handles nullish, whitespace, and numbers', () => {
    expect(normalizeLabel(null)).toBe('')
    expect(normalizeLabel(undefined)).toBe('')
    expect(normalizeLabel('  a   b  ')).toBe('a b')
    expect(normalizeLabel(7)).toBe('7')
  })
})

describe('timingFields', () => {
  it('returns null for invalid entries', () => {
    expect(readTimingNumber(null, 'x')).toBeNull()
    expect(readTimingNumber({}, 'x')).toBeNull()
    expect(readTimingString(null, 'x')).toBeNull()
    expect(readTimingString({ x: 1 }, 'x')).toBeNull()
    expect(readTimingString({ x: 'ok' }, 'x')).toBe('ok')
  })
})

describe('featureDetect', () => {
  it('reports performance availability in happy-dom', () => {
    expect(hasPerformance()).toBe(true)
    expect(typeof hasPerformanceObserver()).toBe('boolean')
    // When the environment lists supportedEntryTypes, trust that list.
    const supported = getSupportedEntryTypes()
    if (supported) {
      expect(Array.isArray(supported)).toBe(true)
    } else {
      expect(supportsEntryType('paint')).toBe(true)
    }
  })

  it('handles supportedEntryTypes getter failures', () => {
    const original = globalThis.PerformanceObserver
    class BrokenObserver {
      static get supportedEntryTypes() {
        throw new Error('boom')
      }
    }
    // @ts-expect-error — mock
    globalThis.PerformanceObserver = BrokenObserver
    expect(getSupportedEntryTypes()).toBeNull()
    expect(supportsEntryType('resource')).toBe(true)
    globalThis.PerformanceObserver = original
  })
})

describe('buildBenchmarkResult optional meta', () => {
  it('includes optional meta fields when provided', () => {
    const result = buildBenchmarkResult({
      meta: {
        createdAt: '2026-01-01T00:00:00.000Z',
        durationMs: 1,
        warnings: [],
        userAgent: 'test',
        url: 'https://example.test',
        title: 'Example',
      },
      navigation: { duration: 1 },
      paint: { firstPaint: 1, firstContentfulPaint: null },
      resources: [],
    })

    expect(result.meta.userAgent).toBe('test')
    expect(result.meta.url).toBe('https://example.test')
    expect(result.meta.title).toBe('Example')
    expect(result.navigation).toBeDefined()
    expect(result.paint).toBeDefined()
  })
})

describe('deepFreeze primitives', () => {
  it('returns non-objects as-is', () => {
    expect(deepFreeze(null)).toBeNull()
    expect(deepFreeze(3)).toBe(3)
  })
})

describe('collector failure paths', () => {
  /** @type {ReturnType<typeof installPerformanceMock>|null} */
  let mock = null

  afterEach(() => {
    mock?.restore()
    mock = null
    vi.restoreAllMocks()
  })

  it('navigation collector warns when getEntriesByType throws', () => {
    mock = installPerformanceMock({ navigation: [sampleNavigationEntry()] })
    vi.spyOn(performance, 'getEntriesByType').mockImplementation(() => {
      throw new Error('nav fail')
    })
    const warnings = []
    expect(collectNavigationTiming({ warnings })).toBeNull()
    expect(warnings[0]).toMatch(/nav fail/)
  })

  it('navigation collector warns when entry list is empty', () => {
    mock = installPerformanceMock({ navigation: [] })
    const warnings = []
    expect(collectNavigationTiming({ warnings })).toBeNull()
    expect(warnings[0]).toMatch(/no navigation entry/)
  })

  it('paint collector tolerates observe failures', () => {
    mock = installPerformanceMock({
      paint: samplePaintEntries(),
      supportedEntryTypes: ['paint'],
    })

    let calls = 0
    // @ts-expect-error — mock
    globalThis.PerformanceObserver = class {
      static supportedEntryTypes = ['paint']
      constructor() {
        calls += 1
      }
      observe() {
        throw new Error(calls === 1 ? 'buffered fail' : 'entryTypes fail')
      }
      disconnect() {
        throw new Error('disconnect fail')
      }
    }

    const collector = createPaintCollector()
    const warnings = []
    collector.start({ warnings })
    const summary = collector.stop({ warnings })
    expect(summary?.firstPaint).toBe(90)
    expect(warnings.some((w) => /Paint PerformanceObserver unsupported/i.test(w))).toBe(true)
    collector.reset()
  })

  it('resource collector warns when observer cannot start', () => {
    mock = installPerformanceMock({
      resource: [sampleResourceEntry()],
    })

    // @ts-expect-error — mock
    globalThis.PerformanceObserver = class {
      static supportedEntryTypes = ['resource']
      observe() {
        throw new Error('nope')
      }
      disconnect() {}
    }

    const collector = createResourceCollector({
      resourceBufferSize: 10,
      redactQueryParams: false,
    })
    const warnings = []
    collector.start({ warnings })
    const resources = collector.stop({ warnings })
    expect(resources).toHaveLength(1)
    expect(warnings.some((w) => /Resource PerformanceObserver unsupported/i.test(w))).toBe(true)
    collector.reset()
  })

  it('resource collector handles buffer read failures', () => {
    mock = installPerformanceMock({ resource: [sampleResourceEntry()] })
    vi.spyOn(performance, 'getEntriesByType').mockImplementation(() => {
      throw new Error('resource buffer fail')
    })

    const collector = createResourceCollector({
      resourceBufferSize: 5,
      redactQueryParams: false,
    })
    const warnings = []
    collector.start({ warnings })
    collector.stop({ warnings })
    expect(warnings.some((w) => /resource buffer fail/i.test(w))).toBe(true)
  })
})

describe('downloadJSON facade', () => {
  /** @type {ReturnType<typeof installPerformanceMock>|null} */
  let mock = null

  afterEach(() => {
    mock?.restore()
    mock = null
    vi.restoreAllMocks()
  })

  it('delegates to browser download helper', () => {
    mock = installPerformanceMock({ navigation: [sampleNavigationEntry()] })
    const createObjectURL = vi.fn(() => 'blob:x')
    const revokeObjectURL = vi.fn()
    vi.stubGlobal('URL', { createObjectURL, revokeObjectURL })
    vi.spyOn(document, 'createElement').mockReturnValue(
      /** @type {HTMLAnchorElement} */ ({
        href: '',
        download: '',
        rel: '',
        style: { display: '' },
        click: vi.fn(),
      }),
    )
    vi.spyOn(document.body, 'appendChild').mockImplementation((n) => n)
    vi.spyOn(document.body, 'removeChild').mockImplementation((n) => n)

    const bench = createBenchmark()
    bench.start()
    const result = bench.stop()
    bench.downloadJSON('result.json', result)
    expect(createObjectURL).toHaveBeenCalled()
  })

  it('throws when Blob is missing', () => {
    const originalBlob = globalThis.Blob
    // @ts-expect-error — simulate
    delete globalThis.Blob
    expect(() => downloadJsonFile('a.json', '{}')).toThrow(UnsupportedEnvironmentError)
    globalThis.Blob = originalBlob
  })
})

describe('additional branch coverage', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('navigation warns when getEntriesByType is missing', () => {
    vi.stubGlobal('performance', {})
    const warnings = []
    expect(collectNavigationTiming({ warnings })).toBeNull()
    expect(warnings[0]).toMatch(/unavailable/i)
  })

  it('navigation stringifies non-Error throws', () => {
    vi.stubGlobal('performance', {
      getEntriesByType() {
        throw 'raw-nav'
      },
    })
    const warnings = []
    expect(collectNavigationTiming({ warnings })).toBeNull()
    expect(warnings[0]).toMatch(/raw-nav/)
  })

  it('paint warns when performance is missing', () => {
    vi.stubGlobal('performance', undefined)
    const collector = createPaintCollector()
    const warnings = []
    collector.start({ warnings })
    expect(warnings[0]).toMatch(/performance missing/i)
    expect(collector.stop({ warnings })).toBeNull()
  })

  it('resource warns when performance is missing', () => {
    vi.stubGlobal('performance', undefined)
    const collector = createResourceCollector({
      resourceBufferSize: 2,
      redactQueryParams: false,
    })
    const warnings = []
    collector.start({ warnings })
    expect(warnings[0]).toMatch(/performance missing/i)
    expect(collector.stop({ warnings })).toEqual([])
  })

  it('buildResult handles missing warnings array', () => {
    const result = buildBenchmarkResult({
      meta: {
        createdAt: '2026-01-01T00:00:00.000Z',
        durationMs: 0,
      },
    })
    expect(result.meta.warnings).toEqual([])
    expect(result.navigation).toBeUndefined()
    expect(result.paint).toBeUndefined()
  })

  it('getSupportedEntryTypes returns null without observer', () => {
    vi.stubGlobal('PerformanceObserver', undefined)
    expect(getSupportedEntryTypes()).toBeNull()
    expect(supportsEntryType('paint')).toBe(true)
  })

  it('getSupportedEntryTypes returns null when property is missing', () => {
    class EmptyObserver {}
    // @ts-expect-error — mock
    globalThis.PerformanceObserver = EmptyObserver
    expect(getSupportedEntryTypes()).toBeNull()
  })

  it('engine stop works when page globals are absent', () => {
    const originalNavigator = globalThis.navigator
    const originalLocation = globalThis.location
    // @ts-expect-error — simulate worker-like env
    delete globalThis.navigator
    // @ts-expect-error — simulate
    delete globalThis.location

    const mock = installPerformanceMock({
      navigation: [sampleNavigationEntry()],
    })
    const bench = createBenchmark({ collectPaint: false, collectResources: false })
    bench.start()
    const result = bench.stop()
    expect(result.meta.userAgent).toBeUndefined()
    expect(result.meta.url).toBeUndefined()
    mock.restore()

    globalThis.navigator = originalNavigator
    globalThis.location = originalLocation
  })

  it('resource normalize uses other initiator fallback', () => {
    const normalized = normalizeResourceEntry({ name: '/x', startTime: 0, duration: 0 }, false)
    expect(normalized.initiatorType).toBe('other')
  })

  it('setResourceTimingBufferSize failures are ignored', () => {
    const mock = installPerformanceMock({ resource: [sampleResourceEntry()] })
    // @ts-expect-error — extend mock
    performance.setResourceTimingBufferSize = () => {
      throw new Error('buffer size denied')
    }
    const collector = createResourceCollector({
      resourceBufferSize: 5,
      redactQueryParams: false,
    })
    const warnings = []
    collector.start({ warnings })
    expect(collector.stop({ warnings }).length).toBe(1)
    mock.restore()
  })
})

describe('engine without performance', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('still allows start/stop with warnings', () => {
    vi.stubGlobal('performance', undefined)
    const bench = createBenchmark({
      collectPaint: false,
      collectResources: false,
      collectNavigation: false,
    })
    bench.start()
    const result = bench.stop()
    expect(result.meta.warnings.some((w) => /Performance API missing/i.test(w))).toBe(true)
  })
})
