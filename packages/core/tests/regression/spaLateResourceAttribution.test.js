/**
 * Regression: an SPA segment dropped the request that finished last.
 *
 * A PerformanceResourceTiming entry only reaches the timeline once its response is fully
 * received, so `stopNavigation()` snapshotting synchronously missed any request that
 * completed in the final milliseconds of the segment — in practice the slowest one.
 * Verified against a real browser before the fix: 5 of 6 requests attributed, the 400 ms
 * request absent from the segment *and* from the whole session.
 *
 * The engine now re-attributes stored segments at stop(), when those entries have landed.
 */

import { afterEach, describe, expect, it } from 'vitest'

import { createBenchmark } from '../../src/index.js'
import { installPerformanceMock, sampleResourceEntry } from '../helpers/performanceMock.js'

describe('regression: late resource entries in SPA segments', () => {
  /** @type {ReturnType<typeof installPerformanceMock>|null} */
  let mock = null

  afterEach(() => {
    mock?.restore()
    mock = null
  })

  it('attributes a resource that only reaches the timeline after stopNavigation()', () => {
    let now = 1000
    mock = installPerformanceMock({
      resource: [
        sampleResourceEntry({
          name: 'https://example.test/api/v1/fast',
          initiatorType: 'fetch',
          startTime: 1100,
          duration: 12,
          transferSize: 50,
        }),
      ],
    })
    // @ts-expect-error — test mock
    performance.now = () => now

    const bench = createBenchmark()
    bench.start()

    now = 1050
    bench.startNavigation('dashboard')
    now = 1500
    const provisional = bench.stopNavigation()

    // The slow request started inside the window but its entry only lands now.
    expect(provisional.resources).toHaveLength(1)
    expect(provisional.network.slowest?.duration).toBe(12)

    mock.addResource(
      sampleResourceEntry({
        name: 'https://example.test/api/v1/slow',
        initiatorType: 'fetch',
        startTime: 1120,
        duration: 400,
        transferSize: 80,
      }),
    )

    now = 1600
    const result = bench.stop()
    const segment = result.navigations[0]

    expect(segment.resources.map((r) => r.name)).toEqual([
      'https://example.test/api/v1/fast',
      'https://example.test/api/v1/slow',
    ])
    expect(segment.network.count).toBe(2)
    // The whole point: the slowest request is the one that used to disappear.
    expect(segment.network.slowest?.name).toBe('https://example.test/api/v1/slow')
    expect(segment.network.slowest?.duration).toBe(400)
    expect(segment.label).toBe('dashboard')
  })

  it('keeps the original snapshot when the capped collector evicted the entry', () => {
    let now = 0
    mock = installPerformanceMock({
      resource: [
        sampleResourceEntry({
          name: 'https://example.test/api/v1/evicted',
          initiatorType: 'fetch',
          startTime: 10,
          duration: 5,
        }),
      ],
    })
    // @ts-expect-error — test mock
    performance.now = () => now

    const bench = createBenchmark({ resourceBufferSize: 1 })
    bench.start()
    bench.startNavigation('a')
    now = 100
    const provisional = bench.stopNavigation()
    expect(provisional.resources).toHaveLength(1)

    // A later resource pushes the in-window entry out of the capped collector.
    mock.clearResources()
    mock.addResource(
      sampleResourceEntry({
        name: 'https://example.test/api/v1/later',
        initiatorType: 'fetch',
        startTime: 200,
        duration: 5,
      }),
    )

    const result = bench.stop()
    expect(result.resources.map((r) => r.name)).toEqual(['https://example.test/api/v1/later'])
    // Re-attribution must not be allowed to lose what the live snapshot already proved.
    expect(result.navigations[0].resources.map((r) => r.name)).toEqual([
      'https://example.test/api/v1/evicted',
    ])
  })
})
