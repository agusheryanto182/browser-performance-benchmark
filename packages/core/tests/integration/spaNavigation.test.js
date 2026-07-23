import { afterEach, describe, expect, it } from 'vitest'

import {
  createBenchmark,
  NavigationAlreadyStartedError,
  NavigationNotStartedError,
  NotStartedError,
  SCHEMA_VERSION,
} from '../../src/index.js'
import {
  installPerformanceMock,
  sampleNavigationEntry,
  samplePaintEntries,
  sampleResourceEntry,
} from '../helpers/performanceMock.js'

describe('SPA navigation API', () => {
  /** @type {ReturnType<typeof installPerformanceMock>|null} */
  let mock = null

  afterEach(() => {
    mock?.restore()
    mock = null
  })

  it('requires start() before startNavigation()', () => {
    const bench = createBenchmark()
    expect(() => bench.startNavigation('home')).toThrow(NotStartedError)
  })

  it('rejects nested startNavigation and stop without start', () => {
    mock = installPerformanceMock({ resource: [] })
    const bench = createBenchmark()
    bench.start()
    expect(() => bench.stopNavigation()).toThrow(NavigationNotStartedError)
    bench.startNavigation('a')
    expect(() => bench.startNavigation('b')).toThrow(NavigationAlreadyStartedError)
    bench.reset()
  })

  it('attributes in-window resources and stores segments on stop()', () => {
    // Use performance.now() from mock (Date.now) — inject resources with startTimes
    // relative to a controlled clock by stubbing performance.now sequence.
    let now = 1000
    mock = installPerformanceMock({
      navigation: [sampleNavigationEntry()],
      paint: samplePaintEntries(),
      resource: [
        sampleResourceEntry({
          name: 'https://example.test/before.js',
          initiatorType: 'script',
          startTime: 900,
          transferSize: 100,
        }),
        sampleResourceEntry({
          name: 'https://example.test/during.js',
          initiatorType: 'script',
          startTime: 1100,
          transferSize: 500,
        }),
        sampleResourceEntry({
          name: 'https://example.test/api/during',
          initiatorType: 'fetch',
          startTime: 1150,
          duration: 20,
          transferSize: 50,
        }),
        sampleResourceEntry({
          name: 'https://example.test/after.js',
          initiatorType: 'script',
          startTime: 2000,
          transferSize: 100,
        }),
      ],
    })

    // Override now() for deterministic windows.
    // @ts-expect-error — test mock
    performance.now = () => now

    const bench = createBenchmark()
    bench.start()
    expect(bench.getState()).toBe('collecting')

    now = 1050
    bench.startNavigation('dashboard')
    expect(bench.getState()).toBe('navigationCollecting')

    now = 1300
    const segment = bench.stopNavigation()
    expect(bench.getState()).toBe('collecting')
    expect(segment.label).toBe('dashboard')
    expect(segment.resources.map((r) => r.name)).toEqual([
      'https://example.test/during.js',
      'https://example.test/api/during',
    ])
    expect(segment.bundles.js.count).toBe(1)
    expect(segment.network.fetchCount).toBe(1)

    const result = bench.stop()
    expect(result.schemaVersion).toBe(SCHEMA_VERSION)
    expect(result.navigations).toHaveLength(1)
    expect(result.navigations[0].label).toBe('dashboard')
  })

  it('auto-closes open navigation on stop() with a warning', () => {
    let now = 100
    mock = installPerformanceMock({
      resource: [
        sampleResourceEntry({
          name: 'https://example.test/api/x',
          initiatorType: 'fetch',
          startTime: 150,
          duration: 10,
        }),
      ],
    })
    // @ts-expect-error — test mock
    performance.now = () => now

    const bench = createBenchmark()
    bench.start()
    now = 120
    bench.startNavigation('open')
    now = 200
    const result = bench.stop()

    expect(result.navigations).toHaveLength(1)
    expect(
      result.meta.warnings.some((w) => /stopNavigation\(\) was applied automatically/i.test(w)),
    ).toBe(true)
  })

  it('warns when resources are disabled during SPA navigation', () => {
    mock = installPerformanceMock({ resource: [] })
    const bench = createBenchmark({ collectResources: false })
    bench.start()
    bench.startNavigation('no-resources')
    const segment = bench.stopNavigation()
    expect(segment.resources).toEqual([])
    expect(segment.warnings.some((w) => /resource collector inactive/i.test(w))).toBe(true)
    bench.stop()
  })

  it('tolerates performance.mark failures', () => {
    mock = installPerformanceMock({ resource: [] })
    // @ts-expect-error — test mock
    performance.mark = () => {
      throw new Error('mark denied')
    }
    const bench = createBenchmark()
    bench.start()
    bench.startNavigation('marked')
    const segment = bench.stopNavigation()
    expect(segment.label).toBe('marked')
    bench.stop()
  })
})
