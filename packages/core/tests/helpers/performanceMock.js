/**
 * Install a controllable Performance + PerformanceObserver mock for tests.
 *
 * @param {object} [options]
 * @param {object[]} [options.navigation]
 * @param {object[]} [options.paint]
 * @param {object[]} [options.resource]
 * @param {string[]} [options.supportedEntryTypes]
 * @param {boolean} [options.disableObserver]
 * @returns {{ addResource: (entry: object) => void, restore: () => void }}
 */
export function installPerformanceMock(options = {}) {
  const store = {
    navigation: [...(options.navigation || [])],
    paint: [...(options.paint || [])],
    resource: [...(options.resource || [])],
  }

  const originalPerformance = globalThis.performance
  const originalObserver = globalThis.PerformanceObserver

  const performanceMock = {
    now: () => Date.now(),
    getEntriesByType(type) {
      if (type === 'navigation') return [...store.navigation]
      if (type === 'paint') return [...store.paint]
      if (type === 'resource') return [...store.resource]
      return []
    },
    setResourceTimingBufferSize() {
      // no-op in tests
    },
  }

  // @ts-expect-error — test mock
  globalThis.performance = performanceMock

  if (options.disableObserver) {
    // @ts-expect-error — intentional removal
    delete globalThis.PerformanceObserver
  } else {
    class MockPerformanceObserver {
      static supportedEntryTypes = options.supportedEntryTypes || [
        'navigation',
        'paint',
        'resource',
      ]

      /**
       * @param {(list: { getEntries: () => object[] }) => void} callback
       */
      constructor(callback) {
        this._callback = callback
        this._types = []
      }

      /**
       * @param {{ type?: string, entryTypes?: string[], buffered?: boolean }} init
       */
      observe(init) {
        if (init.type) {
          this._types = [init.type]
        } else if (init.entryTypes) {
          this._types = [...init.entryTypes]
        }

        // Deliver buffered entries immediately when requested.
        if (init.buffered) {
          for (const type of this._types) {
            const entries = performanceMock.getEntriesByType(type)
            if (entries.length) {
              this._callback({ getEntries: () => entries })
            }
          }
        }
      }

      disconnect() {
        this._types = []
      }
    }

    // @ts-expect-error — test mock
    globalThis.PerformanceObserver = MockPerformanceObserver
  }

  return {
    addResource(entry) {
      store.resource.push(entry)
    },
    restore() {
      globalThis.performance = originalPerformance
      if (originalObserver) {
        globalThis.PerformanceObserver = originalObserver
      } else {
        // @ts-expect-error — cleanup
        delete globalThis.PerformanceObserver
      }
    },
  }
}

/**
 * Sample navigation timing fixture.
 */
export function sampleNavigationEntry() {
  return {
    entryType: 'navigation',
    name: 'https://example.test/',
    startTime: 0,
    duration: 1200,
    unloadEventStart: 0,
    unloadEventEnd: 0,
    redirectStart: 0,
    redirectEnd: 0,
    fetchStart: 10,
    domainLookupStart: 20,
    domainLookupEnd: 30,
    connectStart: 30,
    connectEnd: 50,
    secureConnectionStart: 35,
    requestStart: 55,
    responseStart: 80,
    responseEnd: 120,
    domInteractive: 400,
    domContentLoadedEventStart: 410,
    domContentLoadedEventEnd: 420,
    domComplete: 1100,
    loadEventStart: 1110,
    loadEventEnd: 1200,
    type: 'navigate',
    transferSize: 15000,
    encodedBodySize: 14000,
    decodedBodySize: 40000,
  }
}

/**
 * Sample paint entries.
 */
export function samplePaintEntries() {
  return [
    { name: 'first-paint', startTime: 90, entryType: 'paint', duration: 0 },
    { name: 'first-contentful-paint', startTime: 110, entryType: 'paint', duration: 0 },
  ]
}

/**
 * Sample resource entry.
 *
 * @param {Partial<object>} [overrides]
 */
export function sampleResourceEntry(overrides = {}) {
  return {
    name: 'https://example.test/app.js',
    initiatorType: 'script',
    startTime: 100,
    duration: 50,
    transferSize: 2048,
    encodedBodySize: 2000,
    decodedBodySize: 5000,
    fetchStart: 100,
    responseEnd: 150,
    nextHopProtocol: 'h2',
    ...overrides,
  }
}
