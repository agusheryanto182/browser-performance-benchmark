import { afterEach, describe, expect, it } from 'vitest'

import { createBenchmark, formatNetworkMarkdownSnippet, SCHEMA_VERSION } from '../../src/index.js'
import {
  installPerformanceMock,
  sampleNavigationEntry,
  samplePaintEntries,
  sampleResourceEntry,
} from '../helpers/performanceMock.js'

describe('integration: network on stop()', () => {
  /** @type {ReturnType<typeof installPerformanceMock>|null} */
  let mock = null

  afterEach(() => {
    mock?.restore()
    mock = null
  })

  it('attaches network analysis for fetch/xhr resources', () => {
    mock = installPerformanceMock({
      navigation: [sampleNavigationEntry()],
      paint: samplePaintEntries(),
      resource: [
        sampleResourceEntry({
          name: 'https://example.test/app.js',
          initiatorType: 'script',
          transferSize: 1000,
        }),
        sampleResourceEntry({
          name: 'https://example.test/api/users',
          initiatorType: 'fetch',
          startTime: 200,
          duration: 120,
          transferSize: 400,
          responseStatus: 200,
        }),
        sampleResourceEntry({
          name: 'https://example.test/api/report',
          initiatorType: 'xmlhttprequest',
          startTime: 220,
          duration: 300,
          transferSize: 8000,
          responseStatus: 200,
        }),
      ],
    })

    const bench = createBenchmark()
    bench.start()
    const result = bench.stop()

    expect(result.schemaVersion).toBe(SCHEMA_VERSION)
    expect(result.network.count).toBe(2)
    expect(result.network.fetchCount).toBe(1)
    expect(result.network.xhrCount).toBe(1)
    expect(result.network.slowest?.name).toContain('/api/report')
    expect(result.network.largest?.name).toContain('/api/report')
    expect(result.network.statusCounts['200']).toBe(2)

    const snippet = formatNetworkMarkdownSnippet(result.network)
    expect(snippet).toMatch(/## Network/)
    expect(snippet).toMatch(/Slowest/)
  })
})
