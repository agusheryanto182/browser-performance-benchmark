import {
  AlreadyStartedError,
  NavigationAlreadyStartedError,
  NavigationNotStartedError,
  NotStartedError,
} from '../errors/index.js'
import { buildBenchmarkResult } from '../schema/buildResult.js'
import { analyzeBundles } from '../analyzers/bundleAnalyzer.js'
import { analyzeNetwork } from '../analyzers/networkAnalyzer.js'
import { analyzeCache } from '../analyzers/cacheAnalyzer.js'
import { analyzeCompression } from '../analyzers/compressionAnalyzer.js'
import { analyzeHttpErrors } from '../analyzers/httpErrorAnalyzer.js'
import { analyzeWindowCoverage } from '../analyzers/windowCoverage.js'
import { buildNavigationSegment, rebuildNavigationSegments } from '../navigation/buildSegment.js'
import {
  collectNavigationTiming,
  createPaintCollector,
  createResourceCollector,
} from '../collectors/index.js'
import { deepFreeze, hasPerformance, resolveOptions } from '../utils/index.js'

/**
 * Share of a data set that must be unclassifiable before a warning is raised.
 *
 * Warning only at 100% hid the common case: a same-origin document loading most of its
 * data cross-origin still leaves the majority of rows unknown while a handful of local
 * assets keep the ratio under 1.
 */
export const UNKNOWN_WARNING_RATIO = 0.5

/**
 * @param {number} unknown
 * @param {number} total
 * @returns {boolean}
 */
function exceedsUnknownRatio(unknown, total) {
  return total > 0 && unknown > 0 && unknown / total >= UNKNOWN_WARNING_RATIO
}

/**
 * Lifecycle orchestrator: idle → collecting → (optional navigationCollecting) → idle.
 */
export class BenchmarkEngine {
  /**
   * @param {import('../utils/options.js').BenchmarkOptions} [options]
   */
  constructor(options = {}) {
    /** @type {import('../utils/options.js').BenchmarkOptions} */
    this._factoryOptions = { ...options }
    /** @type {'idle'|'collecting'|'navigationCollecting'} */
    this._state = 'idle'
    /** @type {ReturnType<typeof resolveOptions>|null} */
    this._options = null
    /** @type {number|null} */
    this._startedAt = null
    /**
     * True when performance.now() drove the session clock, which makes the recording
     * window comparable to resource startTime values. Date.now() fallbacks are not.
     *
     * @type {boolean}
     */
    this._sharesTimeOrigin = false
    /** @type {import('../schema/types.js').BenchmarkResult|null} */
    this._lastResult = null
    /** @type {ReturnType<typeof createPaintCollector>|null} */
    this._paintCollector = null
    /** @type {ReturnType<typeof createResourceCollector>|null} */
    this._resourceCollector = null
    /** @type {string[]} */
    this._warnings = []
    /** @type {import('../schema/types.js').NavigationSegmentResult[]} */
    this._navigations = []
    /** @type {{ label: string, startTime: number }|null} */
    this._openNavigation = null
  }

  /** @returns {'idle'|'collecting'|'navigationCollecting'} */
  getState() {
    return this._state
  }

  /** @returns {import('../schema/types.js').BenchmarkResult|null} */
  getLastResult() {
    return this._lastResult
  }

  /**
   * @param {import('../utils/options.js').BenchmarkOptions} [options]
   */
  start(options = {}) {
    if (this._state !== 'idle') {
      throw new AlreadyStartedError()
    }

    this._options = resolveOptions(this._factoryOptions, options)
    this._warnings = []
    this._navigations = []
    this._openNavigation = null
    this._paintCollector = null
    this._resourceCollector = null

    if (!hasPerformance()) {
      this._warnings.push(
        'Performance API missing. Collection will produce limited or empty results.',
      )
    }

    this._sharesTimeOrigin = hasPerformance() && typeof performance.now === 'function'
    this._startedAt = this._sharesTimeOrigin ? performance.now() : Date.now()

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
   * Mark the start of an SPA navigation segment.
   * Requires an active start() session (ADR-0001).
   *
   * @param {string} [label]
   * @returns {void}
   */
  startNavigation(label = '') {
    if (this._state === 'idle') {
      throw new NotStartedError(
        'Benchmark has not been started. Call start() before startNavigation().',
      )
    }
    if (this._openNavigation) {
      throw new NavigationAlreadyStartedError()
    }

    const startTime =
      hasPerformance() && typeof performance.now === 'function' ? performance.now() : Date.now()

    this._openNavigation = { label, startTime }
    this._state = 'navigationCollecting'

    // Best-effort Performance marks for DevTools correlation.
    if (hasPerformance() && typeof performance.mark === 'function') {
      try {
        performance.mark(`bpb-nav-start:${label || 'navigation'}`)
      } catch {
        // ignore
      }
    }
  }

  /**
   * End the open SPA navigation segment and attribute in-window resources.
   *
   * @returns {import('../schema/types.js').NavigationSegmentResult}
   */
  stopNavigation() {
    if (!this._openNavigation) {
      throw new NavigationNotStartedError()
    }

    const endTime =
      hasPerformance() && typeof performance.now === 'function' ? performance.now() : Date.now()

    const { label, startTime } = this._openNavigation
    const warnings = /** @type {string[]} */ ([])

    /** @type {import('../schema/types.js').ResourceEntryNormalized[]} */
    let resources = []
    if (this._resourceCollector) {
      resources = this._resourceCollector.snapshot()
    } else {
      warnings.push(
        'SPA navigation: resource collector inactive; attributed resources will be empty.',
      )
    }

    if (hasPerformance() && typeof performance.mark === 'function') {
      try {
        performance.mark(`bpb-nav-end:${label || 'navigation'}`)
      } catch {
        // ignore
      }
    }

    const segment = buildNavigationSegment({
      label,
      startTime,
      endTime,
      resources,
      warnings,
    })

    this._navigations.push(segment)
    this._openNavigation = null
    this._state = 'collecting'
    return segment
  }

  /**
   * @returns {import('../schema/types.js').BenchmarkResult}
   */
  stop() {
    if (this._state === 'idle' || !this._options || this._startedAt === null) {
      throw new NotStartedError('Benchmark has not been started. Call start() before stop().')
    }

    // Auto-close an open SPA segment so stop() remains safe.
    if (this._openNavigation) {
      this._warnings.push(
        'SPA navigation was still open at stop(); stopNavigation() was applied automatically.',
      )
      this.stopNavigation()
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
    const cache = analyzeCache(resources)
    const compression = analyzeCompression(resources)
    const httpErrors = analyzeHttpErrors(resources)
    // Re-attribute segments now that late-arriving resource entries have landed; the
    // objects returned live from stopNavigation() were provisional.
    const navigations = rebuildNavigationSegments(this._navigations, resources)

    const coverage = this._sharesTimeOrigin
      ? analyzeWindowCoverage(resources, { startTime: this._startedAt, endTime: endedAt })
      : null

    const meta = {
      createdAt: new Date().toISOString(),
      durationMs,
      warnings: [...this._warnings],
      /** @type {import('../schema/types.js').RecordingWindow|undefined} */
      recording: coverage
        ? {
            startTime: this._startedAt,
            endTime: endedAt,
            durationMs,
            resourcesBefore: coverage.before,
            resourcesInside: coverage.inside,
            resourcesAfter: coverage.after,
          }
        : undefined,
      /** @type {string|undefined} */
      userAgent: undefined,
      /** @type {string|undefined} */
      url: undefined,
      /** @type {string|undefined} */
      title: undefined,
    }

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

    // Surface best-effort limits once most rows cannot be classified — not only at 100%.
    if (exceedsUnknownRatio(network.unknownStatusCount, network.count)) {
      meta.warnings.push(
        `Network analysis: HTTP status unavailable for ${network.unknownStatusCount}/${network.count} API-like resource(s) (common in Resource Timing).`,
      )
    }
    if (exceedsUnknownRatio(network.unknownSizeCount, network.count)) {
      meta.warnings.push(
        `Network analysis: response size unknown for ${network.unknownSizeCount}/${network.count} API-like resource(s); reported totals understate real transfer.`,
      )
    }
    if (exceedsUnknownRatio(cache.counts.unknown, cache.total)) {
      meta.warnings.push(
        `Cache analysis: ${cache.counts.unknown}/${cache.total} resource(s) classified as unknown (often cross-origin without Timing-Allow-Origin).`,
      )
    }
    if (exceedsUnknownRatio(compression.counts.unknown, compression.total)) {
      meta.warnings.push(
        `Compression analysis: encoding unknown for ${compression.counts.unknown}/${compression.total} resource(s) (sizes missing or algorithm not exposed).`,
      )
    }

    if (coverage && coverage.before > 0) {
      meta.warnings.push(
        `Recording window: ${coverage.before} of ${resources.length} resource(s) were already in the Resource Timing buffer before start() and fall outside the ${Math.round(durationMs)} ms window.`,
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
          ...(meta.recording ? { recording: meta.recording } : {}),
        },
        navigation,
        paint,
        resources,
        bundles,
        network,
        cache,
        compression,
        httpErrors,
        navigations,
      }),
    )

    this._lastResult = result
    this._cleanupCollectors()
    this._state = 'idle'
    this._options = null
    this._startedAt = null
    this._sharesTimeOrigin = false
    this._warnings = []
    this._navigations = []
    this._openNavigation = null

    return result
  }

  /**
   * Clear an in-progress session without producing a report.
   */
  reset() {
    this._cleanupCollectors()
    this._state = 'idle'
    this._options = null
    this._startedAt = null
    this._sharesTimeOrigin = false
    this._warnings = []
    this._navigations = []
    this._openNavigation = null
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
