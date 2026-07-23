import { afterEach, describe, expect, it } from 'vitest'

import { createBenchmark, SCHEMA_VERSION } from '../../src/index.js'
import {
  installPerformanceMock,
  sampleNavigationEntry,
  samplePaintEntries,
  sampleResourceEntry,
} from '../helpers/performanceMock.js'

describe('integration: start → stop → JSON', () => {
  /** @type {ReturnType<typeof installPerformanceMock>|null} */
  let mock = null

  afterEach(() => {
    mock?.restore()
    mock = null
  })

  it('produces a round-trippable schema v1 document', () => {
    mock = installPerformanceMock({
      navigation: [sampleNavigationEntry()],
      paint: samplePaintEntries(),
      resource: [
        sampleResourceEntry(),
        sampleResourceEntry({
          name: 'https://example.test/styles.css',
          initiatorType: 'link',
          startTime: 120,
        }),
      ],
    })

    const bench = createBenchmark()
    bench.start({ collectNavigation: true, collectPaint: true, collectResources: true })
    expect(bench.getState()).toBe('collecting')

    const result = bench.stop()
    expect(bench.getState()).toBe('idle')

    expect(result.schemaVersion).toBe(SCHEMA_VERSION)
    expect(Array.isArray(result.meta.warnings)).toBe(true)
    expect(result.resources.length).toBe(2)
    expect(result.bundles.js.count).toBe(1)
    expect(result.bundles.css.count).toBe(1)
    expect(result.bundles.totals.count).toBe(2)

    const pretty = bench.toJSON()
    const parsed = JSON.parse(pretty)
    expect(parsed.navigation.fetchStart).toBe(10)
    expect(parsed.paint.firstPaint).toBe(90)
    expect(parsed.resources[1].initiatorType).toBe('link')
    expect(parsed.bundles.totals.transferSize).toBeGreaterThan(0)
  })
})
