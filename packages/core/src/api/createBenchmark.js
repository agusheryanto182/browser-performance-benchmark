import { BenchmarkEngine } from '../engine/BenchmarkEngine.js'
import { NotStartedError, UnsupportedEnvironmentError } from '../errors/index.js'
import { downloadJsonFile } from '../browserIo/downloadJson.js'
import { downloadTextFile } from '../browserIo/downloadText.js'
import { generateHTML, generateMarkdown, generateNotion } from '../reporters/index.js'
import { compare as compareResults, formatComparisonMarkdown } from '../compare/index.js'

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
   * Resolve a result argument or fall back to the last stop() snapshot.
   *
   * @param {import('../schema/types.js').BenchmarkResult} [result]
   * @returns {import('../schema/types.js').BenchmarkResult}
   */
  _requireResult(result) {
    const target = result ?? this._engine.getLastResult()
    if (!target) {
      throw new NotStartedError(
        'No benchmark result available. Pass a result or call stop() first.',
      )
    }
    return target
  }

  /**
   * Serialize a result (or the last result) to JSON.
   *
   * @param {import('../schema/types.js').BenchmarkResult} [result]
   * @param {boolean} [pretty=true]
   * @returns {string}
   */
  toJSON(result, pretty = true) {
    const target = this._requireResult(result)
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

  /**
   * Generate a Markdown report from a result (or the last result).
   *
   * @param {import('../schema/types.js').BenchmarkResult} [result]
   * @param {import('../reporters/reportOptions.js').ReportOptions} [options]
   * @returns {string}
   */
  generateMarkdown(result, options = {}) {
    return generateMarkdown(this._requireResult(result), options)
  }

  /**
   * Generate a Notion-paste-friendly Markdown report.
   *
   * @param {import('../schema/types.js').BenchmarkResult} [result]
   * @param {import('../reporters/reportOptions.js').ReportOptions} [options]
   * @returns {string}
   */
  generateNotion(result, options = {}) {
    return generateNotion(this._requireResult(result), options)
  }

  /**
   * Generate a standalone HTML report.
   *
   * @param {import('../schema/types.js').BenchmarkResult} [result]
   * @param {import('../reporters/reportOptions.js').ReportOptions} [options]
   * @returns {string}
   */
  generateHTML(result, options = {}) {
    return generateHTML(this._requireResult(result), options)
  }

  /**
   * Download a Markdown report file (browser only).
   *
   * @param {string} [filename='benchmark-report.md']
   * @param {import('../schema/types.js').BenchmarkResult} [result]
   * @param {import('../reporters/reportOptions.js').ReportOptions} [options]
   * @returns {void}
   */
  downloadMarkdown(filename = 'benchmark-report.md', result, options = {}) {
    const text = this.generateMarkdown(result, options)
    downloadTextFile(filename, text, 'text/markdown;charset=utf-8')
  }

  /**
   * Download a Notion Markdown report file (browser only).
   *
   * @param {string} [filename='benchmark-report.notion.md']
   * @param {import('../schema/types.js').BenchmarkResult} [result]
   * @param {import('../reporters/reportOptions.js').ReportOptions} [options]
   * @returns {void}
   */
  downloadNotion(filename = 'benchmark-report.notion.md', result, options = {}) {
    const text = this.generateNotion(result, options)
    downloadTextFile(filename, text, 'text/markdown;charset=utf-8')
  }

  /**
   * Download an HTML report file (browser only).
   *
   * @param {string} [filename='benchmark-report.html']
   * @param {import('../schema/types.js').BenchmarkResult} [result]
   * @param {import('../reporters/reportOptions.js').ReportOptions} [options]
   * @returns {void}
   */
  downloadHTML(filename = 'benchmark-report.html', result, options = {}) {
    const text = this.generateHTML(result, options)
    downloadTextFile(filename, text, 'text/html;charset=utf-8')
  }

  /**
   * Compare two BenchmarkResult documents (pure helper on the facade).
   *
   * @param {import('../schema/types.js').BenchmarkResult} before
   * @param {import('../schema/types.js').BenchmarkResult} after
   * @param {import('../compare/options.js').CompareOptions} [options]
   * @returns {import('../compare/compare.js').ComparisonResult}
   */
  compare(before, after, options = {}) {
    return compareResults(before, after, options)
  }

  /**
   * Compare two results and return a Markdown comparison report.
   *
   * @param {import('../schema/types.js').BenchmarkResult} before
   * @param {import('../schema/types.js').BenchmarkResult} after
   * @param {import('../compare/options.js').CompareOptions & { title?: string }} [options]
   * @returns {string}
   */
  generateComparisonMarkdown(before, after, options = {}) {
    const comparison = compareResults(before, after, options)
    return formatComparisonMarkdown(comparison, { title: options.title })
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
