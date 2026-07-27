import {
  hasPerformance,
  hasPerformanceObserver,
  supportsEntryType,
} from '../utils/featureDetect.js'
import { maybeRedactUrl } from '../utils/redactUrl.js'
import { readTimingNumber, readTimingString } from '../utils/timingFields.js'

/** Prefix of the warning raised when the browser's own resource buffer overflows. */
export const BUFFER_FULL_WARNING = 'Resource Timing buffer full:'

/**
 * @param {*} entry
 * @param {boolean} redactQueryParams
 * @returns {import('../schema/types.js').ResourceEntryNormalized}
 */
export function normalizeResourceEntry(entry, redactQueryParams) {
  const record = /** @type {Record<string, unknown>} */ (entry)
  const rawName = typeof record.name === 'string' ? record.name : ''
  return {
    name: maybeRedactUrl(rawName, redactQueryParams),
    initiatorType:
      typeof record.initiatorType === 'string' && record.initiatorType
        ? record.initiatorType
        : 'other',
    startTime: readTimingNumber(record, 'startTime') ?? 0,
    duration: readTimingNumber(record, 'duration') ?? 0,
    transferSize: readTimingNumber(record, 'transferSize') ?? 0,
    encodedBodySize: readTimingNumber(record, 'encodedBodySize') ?? 0,
    decodedBodySize: readTimingNumber(record, 'decodedBodySize') ?? 0,
    fetchStart: readTimingNumber(record, 'fetchStart') ?? 0,
    responseEnd: readTimingNumber(record, 'responseEnd') ?? 0,
    nextHopProtocol: readTimingString(record, 'nextHopProtocol') || undefined,
    responseStatus:
      typeof record.responseStatus === 'number' && Number.isFinite(record.responseStatus)
        ? record.responseStatus
        : undefined,
    // Optional Chrome / future fields used by cache & compression heuristics.
    deliveryType: readTimingString(record, 'deliveryType') || undefined,
    contentEncoding: readTimingString(record, 'contentEncoding') || undefined,
  }
}

/**
 * Resource Timing collector with buffer + observer and a hard cap.
 *
 * @param {{ resourceBufferSize: number, redactQueryParams: boolean }} options
 * @returns {{
 *   start: (ctx: { warnings: string[] }) => void,
 *   stop: (ctx: { warnings: string[] }) => import('../schema/types.js').ResourceEntryNormalized[],
 *   snapshot: () => import('../schema/types.js').ResourceEntryNormalized[],
 *   reset: () => void,
 * }}
 */
export function createResourceCollector(options) {
  /** @type {PerformanceObserver|null} */
  let observer = null
  /** @type {import('../schema/types.js').ResourceEntryNormalized[]} */
  const resources = []
  /** @type {string[]} */
  const localWarnings = []
  const seen = new Set()
  /** @type {(() => void)|null} */
  let detachBufferFull = null

  /**
   * The browser drops resource entries once its own timeline buffer fills (250 by
   * default in Chrome), which silently understates every byte and count we report.
   * Listening for the event turns that into a warning instead of a quiet undercount.
   *
   * @returns {void}
   */
  function watchBufferFull() {
    if (!hasPerformance() || typeof performance.addEventListener !== 'function') {
      return
    }

    const handler = () => {
      if (!localWarnings.some((w) => w.startsWith(BUFFER_FULL_WARNING))) {
        localWarnings.push(
          `${BUFFER_FULL_WARNING} the browser dropped resource entries; counts and byte totals understate the real page. Raise the buffer before load with performance.setResourceTimingBufferSize().`,
        )
      }

      // Best effort: give the timeline more room so the next overflow is less likely.
      if (typeof performance.setResourceTimingBufferSize === 'function') {
        try {
          performance.setResourceTimingBufferSize(options.resourceBufferSize)
        } catch {
          // optional
        }
      }
    }

    try {
      performance.addEventListener('resourcetimingbufferfull', handler)
      detachBufferFull = () => {
        try {
          performance.removeEventListener('resourcetimingbufferfull', handler)
        } catch {
          // ignore
        }
      }
    } catch {
      detachBufferFull = null
    }
  }

  /**
   * @param {*} entry
   */
  function pushEntry(entry) {
    // Normalize first, then derive the dedup key from the normalized entry so the
    // insert key and the eviction key (below) are computed from identical fields.
    // Keying off the raw entry here would mismatch eviction when redaction rewrites
    // `name` or when raw timing fields are missing (undefined vs the normalized 0).
    const normalized = normalizeResourceEntry(entry, options.redactQueryParams)
    const key = `${normalized.name}|${normalized.startTime}|${normalized.duration}|${normalized.transferSize}`
    if (seen.has(key)) {
      return
    }
    seen.add(key)

    resources.push(normalized)

    // Drop oldest when over cap.
    while (resources.length > options.resourceBufferSize) {
      const removed = resources.shift()
      if (removed) {
        seen.delete(
          `${removed.name}|${removed.startTime}|${removed.duration}|${removed.transferSize}`,
        )
      }
    }
  }

  /**
   * @param {PerformanceObserverEntryList} list
   */
  function ingestList(list) {
    const entries = typeof list.getEntries === 'function' ? list.getEntries() : []
    for (const entry of entries) {
      pushEntry(entry)
    }
  }

  /**
   * @param {{ warnings: string[] }} ctx
   */
  function start(ctx) {
    if (!hasPerformance()) {
      ctx.warnings.push('Resource Timing unavailable: performance missing.')
      return
    }

    if (typeof performance.getEntriesByType === 'function') {
      try {
        for (const entry of performance.getEntriesByType('resource')) {
          pushEntry(entry)
        }
      } catch (error) {
        localWarnings.push(
          `Resource Timing buffer read failed: ${error instanceof Error ? error.message : String(error)}`,
        )
      }
    }

    // Best-effort buffer size hint when supported. This only protects entries recorded
    // from here on — anything the browser dropped before start() is already unrecoverable,
    // so automation must raise the size before the document loads.
    if (typeof performance.setResourceTimingBufferSize === 'function') {
      try {
        performance.setResourceTimingBufferSize(options.resourceBufferSize)
      } catch {
        // optional
      }
    }

    watchBufferFull()

    if (!hasPerformanceObserver() || !supportsEntryType('resource')) {
      return
    }

    try {
      observer = new PerformanceObserver((list) => {
        ingestList(list)
      })
      observer.observe({ type: 'resource', buffered: true })
    } catch {
      try {
        observer = new PerformanceObserver((list) => {
          ingestList(list)
        })
        observer.observe({ entryTypes: ['resource'] })
      } catch (error) {
        localWarnings.push(
          `Resource PerformanceObserver unsupported: ${error instanceof Error ? error.message : String(error)}`,
        )
        observer = null
      }
    }
  }

  /**
   * @param {{ warnings: string[] }} ctx
   * @returns {import('../schema/types.js').ResourceEntryNormalized[]}
   */
  function stop(ctx) {
    if (observer) {
      try {
        observer.disconnect()
      } catch {
        // ignore
      }
      observer = null
    }

    if (detachBufferFull) {
      detachBufferFull()
      detachBufferFull = null
    }

    // Final flush from the performance timeline.
    if (hasPerformance() && typeof performance.getEntriesByType === 'function') {
      try {
        for (const entry of performance.getEntriesByType('resource')) {
          pushEntry(entry)
        }
      } catch {
        // ignore
      }
    }

    for (const warning of localWarnings) {
      ctx.warnings.push(warning)
    }

    return [...resources]
  }

  /**
   * Return a copy of collected resources without stopping observers.
   * Used by SPA navigation attribution while the session stays open.
   *
   * @returns {import('../schema/types.js').ResourceEntryNormalized[]}
   */
  function snapshot() {
    // Best-effort flush from the live Performance timeline.
    if (hasPerformance() && typeof performance.getEntriesByType === 'function') {
      try {
        for (const entry of performance.getEntriesByType('resource')) {
          pushEntry(entry)
        }
      } catch {
        // ignore
      }
    }
    return [...resources]
  }

  function reset() {
    if (observer) {
      try {
        observer.disconnect()
      } catch {
        // ignore
      }
      observer = null
    }
    if (detachBufferFull) {
      detachBufferFull()
      detachBufferFull = null
    }
    resources.length = 0
    seen.clear()
    localWarnings.length = 0
  }

  return { start, stop, snapshot, reset }
}
