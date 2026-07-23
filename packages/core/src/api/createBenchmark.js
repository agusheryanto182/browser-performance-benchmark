import { BenchmarkEngine } from '../engine/BenchmarkEngine.js'
import { NotStartedError, UnsupportedEnvironmentError } from '../errors/index.js'
import { downloadJsonFile } from '../browserIo/downloadJson.js'

/**
 * Public facade wrapping BenchmarkEngine.
 */
export class PerformanceBenchmark {
  /**
   * @param {import('../utils/options.js').BenchmarkOptions} [options]
   */
  constructor(options = {}) {
    /** @type {BenchmarkEngine} */
    this._engine = new BenchmarkEngine(options)
  }

  /**
   * Begin collecting performance entries.
   *
   * @param {import('../utils/options.js').BenchmarkOptions} [options]
   * @returns {void}
   */
  start(options = {}) {
    this._engine.start(options)
  }

  /**
   * Stop collecting and return an immutable snapshot.
   *
   * @returns {import('../schema/types.js').BenchmarkResult}
   */
  stop() {
    return this._engine.stop()
  }

  /**
   * Begin an SPA navigation segment (requires active start()).
   *
   * @param {string} [label]
   * @returns {void}
   */
  startNavigation(label = '') {
    this._engine.startNavigation(label)
  }

  /**
   * End the open SPA navigation segment.
   *
   * @returns {import('../schema/types.js').NavigationSegmentResult}
   */
  stopNavigation() {
    return this._engine.stopNavigation()
  }

  /**
   * @returns {'idle'|'collecting'|'navigationCollecting'}
   */
  getState() {
    return this._engine.getState()
  }

  /**
   * @returns {import('../schema/types.js').BenchmarkResult|null}
   */
  getLastResult() {
    return this._engine.getLastResult()
  }

  /**
   * Clear an in-progress session without producing a report.
   *
   * @returns {void}
   */
  reset() {
    this._engine.reset()
  }

  /**
   * Serialize a result (or the last result) to JSON.
   *
   * @param {import('../schema/types.js').BenchmarkResult} [result]
   * @param {boolean} [pretty=true]
   * @returns {string}
   */
  toJSON(result, pretty = true) {
    const target = result ?? this._engine.getLastResult()
    if (!target) {
      throw new NotStartedError(
        'No benchmark result available. Pass a result or call stop() first.',
      )
    }
    return pretty ? JSON.stringify(target, null, 2) : JSON.stringify(target)
  }

  /**
   * Trigger a browser file download of JSON results.
   *
   * @param {string} [filename='benchmark-result.json']
   * @param {import('../schema/types.js').BenchmarkResult} [result]
   * @returns {void}
   */
  downloadJSON(filename = 'benchmark-result.json', result) {
    const json = this.toJSON(result, true)
    downloadJsonFile(filename, json)
  }
}

/**
 * Create an isolated benchmark instance.
 *
 * @param {import('../utils/options.js').BenchmarkOptions} [options]
 * @returns {PerformanceBenchmark}
 */
export function createBenchmark(options = {}) {
  return new PerformanceBenchmark(options)
}

export { NotStartedError, UnsupportedEnvironmentError }
