/**
 * Bookmarklet-owned singleton wrapper around createBenchmark().
 * Lives in the adapter — core stays factory-first (ADR-0001).
 */

import { createBenchmark } from '../../../packages/core/src/index.js'

/** @type {import('../../../packages/core/src/api/createBenchmark.js').PerformanceBenchmark|null} */
let instance = null

/**
 * Return the shared benchmark instance for this page session.
 *
 * @param {import('../../../packages/core/src/utils/options.js').BenchmarkOptions} [options]
 * @returns {import('../../../packages/core/src/api/createBenchmark.js').PerformanceBenchmark}
 */
export function getBookmarkletBenchmark(options = {}) {
  if (!instance) {
    instance = createBenchmark(options)
  }
  return instance
}

/**
 * Drop the singleton (tests / panel reset).
 *
 * @returns {void}
 */
export function resetBookmarkletBenchmark() {
  if (instance) {
    try {
      instance.reset()
    } catch {
      // ignore — may already be idle
    }
  }
  instance = null
}
