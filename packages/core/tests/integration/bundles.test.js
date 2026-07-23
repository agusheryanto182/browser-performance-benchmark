import { afterEach, describe, expect, it } from 'vitest'

import { createBenchmark, formatBundlesMarkdownSnippet, SCHEMA_VERSION } from '../../src/index.js'
import {
  installPerformanceMock,
  sampleNavigationEntry,
  samplePaintEntries,
  sampleResourceEntry,
} from '../helpers/performanceMock.js'

describe('integration: bundles on stop()', () => {
  /** @type {ReturnType<typeof installPerformanceMock>|null} */
  let mock = null

  afterEach(() => {
    mock?.restore()
    mock = null
  })

  it('attaches bundle analysis and markdown snippet stays pure', () => {
    mock = installPerformanceMock({
      navigation: [sampleNavigationEntry()],
      paint: samplePaintEntries(),
      resource: [
        sampleResourceEntry({
          name: 'https://example.test/app.js',
          initiatorType: 'script',
          transferSize: 2048,
        }),
        sampleResourceEntry({
          name: 'https://example.test/app.css',
          initiatorType: 'link',
          startTime: 120,
          transferSize: 512,
          encodedBodySize: 500,
          decodedBodySize: 1500,
        }),
        sampleResourceEntry({
          name: 'https://example.test/hidden.js',
          initiatorType: 'script',
          startTime: 130,
          transferSize: 0,
          encodedBodySize: 0,
          decodedBodySize: 0,
        }),
      ],
    })

    const bench = createBenchmark()
    bench.start()
    const result = bench.stop()

    expect(result.schemaVersion).toBe(SCHEMA_VERSION)
    expect(result.bundles.js.count).toBe(2)
    expect(result.bundles.css.count).toBe(1)
    expect(result.bundles.largest?.name).toContain('app.js')
    expect(result.bundles.unknownSizeCount).toBe(1)
    expect(result.meta.warnings.some((w) => /unknown sizes/i.test(w))).toBe(true)

    const snippet = formatBundlesMarkdownSnippet(result.bundles)
    expect(snippet).toMatch(/## Bundles/)
    expect(snippet).toMatch(/Timing-Allow-Origin|unknown|0 sizes/i)
  })
})
