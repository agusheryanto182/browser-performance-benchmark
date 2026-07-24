import { afterEach, describe, expect, it } from 'vitest'

import {
  AlreadyStartedError,
  createBenchmark,
  NotStartedError,
  PACKAGE_NAME,
  PHASE,
  PHASE_STATUS,
  SCHEMA_VERSION,
  VERSION,
} from '../../src/index.js'
import {
  installPerformanceMock,
  sampleNavigationEntry,
  samplePaintEntries,
  sampleResourceEntry,
} from '../helpers/performanceMock.js'

describe('core public exports (Phase 11)', () => {
  it('exposes package metadata and schema version', () => {
    expect(VERSION).toBe('0.1.0')
    expect(PACKAGE_NAME).toBe('browser-performance-benchmark')
    expect(PHASE).toBe(11)
    expect(PHASE_STATUS).toMatch(/Phase 11/i)
    expect(SCHEMA_VERSION).toBe('1.4.0')
  })

  it('exports createBenchmark factory', () => {
    expect(typeof createBenchmark).toBe('function')
  })
})

describe('createBenchmark lifecycle', () => {
  /** @type {ReturnType<typeof installPerformanceMock>|null} */
  let mock = null

  afterEach(() => {
    mock?.restore()
    mock = null
  })

  it('starts idle and transitions through collecting', () => {
    mock = installPerformanceMock({
      navigation: [sampleNavigationEntry()],
      paint: samplePaintEntries(),
      resource: [sampleResourceEntry()],
    })

    const bench = createBenchmark()
    expect(bench.getState()).toBe('idle')
    expect(bench.getLastResult()).toBeNull()

    bench.start()
    expect(bench.getState()).toBe('collecting')

    const result = bench.stop()
    expect(bench.getState()).toBe('idle')
    expect(result.schemaVersion).toBe('1.4.0')
    expect(result.meta.durationMs).toBeGreaterThanOrEqual(0)
    expect(result.navigation?.domComplete).toBe(1100)
    expect(result.paint?.firstPaint).toBe(90)
    expect(result.paint?.firstContentfulPaint).toBe(110)
    expect(result.resources).toHaveLength(1)
    expect(result.resources[0].name).toContain('app.js')
    expect(result.bundles.js.count).toBe(1)
    expect(result.bundles.largest?.name).toContain('app.js')
    expect(result.cache.total).toBe(1)
    expect(result.compression.total).toBe(1)
    expect(bench.getLastResult()).toBe(result)
  })

  it('throws AlreadyStartedError on double start', () => {
    mock = installPerformanceMock()
    const bench = createBenchmark()
    bench.start()
    expect(() => bench.start()).toThrow(AlreadyStartedError)
    bench.reset()
  })

  it('throws NotStartedError on stop without start', () => {
    const bench = createBenchmark()
    expect(() => bench.stop()).toThrow(NotStartedError)
  })

  it('reset returns to idle without a result', () => {
    mock = installPerformanceMock({ resource: [sampleResourceEntry()] })
    const bench = createBenchmark()
    bench.start()
    bench.reset()
    expect(bench.getState()).toBe('idle')
    expect(bench.getLastResult()).toBeNull()
  })

  it('honors collect* option flags', () => {
    mock = installPerformanceMock({
      navigation: [sampleNavigationEntry()],
      paint: samplePaintEntries(),
      resource: [sampleResourceEntry()],
    })

    const bench = createBenchmark({
      collectNavigation: false,
      collectPaint: false,
      collectResources: false,
    })
    bench.start()
    const result = bench.stop()

    expect(result.navigation).toBeUndefined()
    expect(result.paint).toBeUndefined()
    expect(result.resources).toEqual([])
  })

  it('redacts query params when enabled', () => {
    mock = installPerformanceMock({
      resource: [
        sampleResourceEntry({
          name: 'https://example.test/api?token=secret',
        }),
      ],
    })

    const bench = createBenchmark({ redactQueryParams: true })
    bench.start()
    const result = bench.stop()
    expect(result.resources[0].name).toBe('https://example.test/api')
  })

  it('freezes the stop() snapshot', () => {
    mock = installPerformanceMock({
      navigation: [sampleNavigationEntry()],
    })
    const bench = createBenchmark()
    bench.start()
    const result = bench.stop()
    expect(Object.isFrozen(result)).toBe(true)
    expect(Object.isFrozen(result.meta)).toBe(true)

    const json = bench.toJSON(result, false)
    const parsed = JSON.parse(json)
    expect(parsed.schemaVersion).toBe('1.4.0')
  })

  it('throws when toJSON has no result', () => {
    const bench = createBenchmark()
    expect(() => bench.toJSON()).toThrow(NotStartedError)
  })

  it('warns when paint entries are missing', () => {
    mock = installPerformanceMock({
      navigation: [sampleNavigationEntry()],
      paint: [],
      resource: [],
    })
    const bench = createBenchmark()
    bench.start()
    const result = bench.stop()
    expect(result.paint).toBeUndefined()
    expect(result.meta.warnings.some((w) => /Paint Timing/i.test(w))).toBe(true)
  })
})
