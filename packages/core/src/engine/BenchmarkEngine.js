import { AlreadyStartedError, NotStartedError } from '../errors/index.js'
import { buildBenchmarkResult } from '../schema/buildResult.js'
import { analyzeBundles } from '../analyzers/bundleAnalyzer.js'
import { analyzeNetwork } from '../analyzers/networkAnalyzer.js'
import {
  collectNavigationTiming,
  createPaintCollector,
  createResourceCollector,
} from '../collectors/index.js'
import { deepFreeze, hasPerformance, resolveOptions } from '../utils/index.js'

/**
 * Lifecycle orchestrator: idle → collecting → idle.
 * Collectors gather raw signals; this class assembles the snapshot.
 */
export class BenchmarkEngine {
  /**
   * @param {import('../utils/options.js').BenchmarkOptions} [options]
   */
  constructor(options = {}) {
    /** @type {import('../utils/options.js').BenchmarkOptions} */
    this._factoryOptions = { ...options }
    /** @type {'idle'|'collecting'} */
    this._state = 'idle'
    /** @type {ReturnType<typeof resolveOptions>|null} */
    this._options = null
    /** @type {number|null} */
    this._startedAt = null
    /** @type {import('../schema/types.js').BenchmarkResult|null} */
    this._lastResult = null
    /** @type {ReturnType<typeof createPaintCollector>|null} */
    this._paintCollector = null
    /** @type {ReturnType<typeof createResourceCollector>|null} */
    this._resourceCollector = null
    /** @type {string[]} */
    this._warnings = []
  }

  /** @returns {'idle'|'collecting'} */
  getState() {
    return this._state
  }

  /** @returns {import('../schema/types.js').BenchmarkResult|null} */
  getLastResult() {
    return this._lastResult
  }

  /**
   * Begin collection. Throws if already collecting.
   *
   * @param {import('../utils/options.js').BenchmarkOptions} [options]
   */
  start(options = {}) {
    if (this._state === 'collecting') {
      throw new AlreadyStartedError()
    }

    this._options = resolveOptions(this._factoryOptions, options)
    this._warnings = []
    this._paintCollector = null
    this._resourceCollector = null

    if (!hasPerformance()) {
      this._warnings.push(
        'Performance API missing. Collection will produce limited or empty results.',
      )
    }

    this._startedAt =
      hasPerformance() && typeof performance.now === 'function' ? performance.now() : Date.now()

    if (this._options.collectPaint) {
      this._paintCollector = createPaintCollector()
      this._paintCollector.start({ warnings: this._warnings })
    }

    if (this._options.collectResources) {
      this._resourceCollector = createResourceCollector({
        resourceBufferSize: this._options.resourceBufferSize,
        redactQueryParams: this._options.redactQueryParams,
      })
      this._resourceCollector.start({ warnings: this._warnings })
    }

    this._state = 'collecting'
  }

  /**
   * Stop collectors and return a frozen BenchmarkResult.
   *
   * @returns {import('../schema/types.js').BenchmarkResult}
   */
  stop() {
    if (this._state !== 'collecting' || !this._options || this._startedAt === null) {
      throw new NotStartedError('Benchmark has not been started. Call start() before stop().')
    }

    const endedAt =
      hasPerformance() && typeof performance.now === 'function' ? performance.now() : Date.now()
    const durationMs = Math.max(0, endedAt - this._startedAt)

    /** @type {import('../schema/types.js').NavigationTimingSummary|null} */
    let navigation = null
    if (this._options.collectNavigation) {
      navigation = collectNavigationTiming({ warnings: this._warnings })
    }

    /** @type {import('../schema/types.js').PaintTimingSummary|null} */
    let paint = null
    if (this._paintCollector) {
      paint = this._paintCollector.stop({ warnings: this._warnings })
    }

    /** @type {import('../schema/types.js').ResourceEntryNormalized[]} */
    let resources = []
    if (this._resourceCollector) {
      resources = this._resourceCollector.stop({ warnings: this._warnings })
    }

    const bundles = analyzeBundles(resources)
    const network = analyzeNetwork(resources)

    const meta = {
      createdAt: new Date().toISOString(),
      durationMs,
      warnings: [...this._warnings],
      /** @type {string|undefined} */
      userAgent: undefined,
      /** @type {string|undefined} */
      url: undefined,
      /** @type {string|undefined} */
      title: undefined,
    }

    // Capture page context when running in a browser document.
    if (typeof navigator !== 'undefined' && typeof navigator.userAgent === 'string') {
      meta.userAgent = navigator.userAgent
    }
    if (typeof location !== 'undefined' && typeof location.href === 'string') {
      meta.url = location.href
    }
    if (typeof document !== 'undefined' && typeof document.title === 'string') {
      meta.title = document.title
    }

    if (bundles.unknownSizeCount > 0) {
      meta.warnings.push(
        `Bundle analysis: ${bundles.unknownSizeCount} JS/CSS resource(s) have unknown sizes (often cross-origin).`,
      )
    }

    if (network.count > 0 && network.unknownStatusCount === network.count) {
      meta.warnings.push(
        'Network analysis: HTTP status unavailable for all API-like resources (common in Resource Timing).',
      )
    }

    const result = deepFreeze(
      buildBenchmarkResult({
        meta: {
          createdAt: meta.createdAt,
          durationMs: meta.durationMs,
          warnings: meta.warnings,
          ...(meta.userAgent ? { userAgent: meta.userAgent } : {}),
          ...(meta.url ? { url: meta.url } : {}),
          ...(meta.title ? { title: meta.title } : {}),
        },
        navigation,
        paint,
        resources,
        bundles,
        network,
      }),
    )

    this._lastResult = result
    this._cleanupCollectors()
    this._state = 'idle'
    this._options = null
    this._startedAt = null
    this._warnings = []

    return result
  }

  /**
   * Clear active collectors without producing a result.
   */
  reset() {
    this._cleanupCollectors()
    this._state = 'idle'
    this._options = null
    this._startedAt = null
    this._warnings = []
  }

  /**
   * Disconnect collectors and clear session fields.
   * @returns {void}
   */
  _cleanupCollectors() {
    if (this._paintCollector) {
      this._paintCollector.reset()
      this._paintCollector = null
    }
    if (this._resourceCollector) {
      this._resourceCollector.reset()
      this._resourceCollector = null
    }
  }
}
