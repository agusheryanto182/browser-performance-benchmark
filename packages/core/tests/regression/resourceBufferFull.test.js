/**
 * Regression: the browser's own Resource Timing buffer overflowed silently.
 *
 * Chrome keeps 250 resource entries by default and discards the rest. Verified against a
 * real browser before the fix: a page with 300 assets reported 250 resources and 126,250
 * bytes instead of 300 / 151,500 — a 17% undercount with an empty `meta.warnings`.
 *
 * Entries dropped before `start()` cannot be recovered in-page (automation must raise the
 * buffer via an init script), but an overflow that happens while collecting must never
 * pass unreported.
 */

import { afterEach, describe, expect, it } from 'vitest'

import { createBenchmark } from '../../src/index.js'
import { BUFFER_FULL_WARNING } from '../../src/collectors/resourceCollector.js'
import { installPerformanceMock, sampleResourceEntry } from '../helpers/performanceMock.js'

describe('regression: Resource Timing buffer overflow', () => {
  /** @type {ReturnType<typeof installPerformanceMock>|null} */
  let mock = null

  afterEach(() => {
    mock?.restore()
    mock = null
  })

  it('warns when the browser reports a full buffer during collection', () => {
    mock = installPerformanceMock({ resource: [sampleResourceEntry()] })

    const bench = createBenchmark()
    bench.start()
    mock.fireBufferFull()
    const result = bench.stop()

    const warning = result.meta.warnings.find((w) => w.startsWith(BUFFER_FULL_WARNING))
    expect(warning).toBeDefined()
    expect(warning).toMatch(/understate/i)
  })

  it('reports the overflow once, however often the browser fires it', () => {
    mock = installPerformanceMock({ resource: [] })

    const bench = createBenchmark()
    bench.start()
    mock.fireBufferFull()
    mock.fireBufferFull()
    mock.fireBufferFull()
    const result = bench.stop()

    expect(result.meta.warnings.filter((w) => w.startsWith(BUFFER_FULL_WARNING))).toHaveLength(1)
  })

  it('stays silent when no overflow occurs', () => {
    mock = installPerformanceMock({ resource: [sampleResourceEntry()] })

    const bench = createBenchmark()
    bench.start()
    const result = bench.stop()

    expect(result.meta.warnings.some((w) => w.startsWith(BUFFER_FULL_WARNING))).toBe(false)
  })

  it('does not throw when performance has no event target methods', () => {
    mock = installPerformanceMock({ resource: [] })
    // @ts-expect-error — simulate an environment without addEventListener on performance
    delete performance.addEventListener

    const bench = createBenchmark()
    bench.start()
    expect(() => bench.stop()).not.toThrow()
  })
})
