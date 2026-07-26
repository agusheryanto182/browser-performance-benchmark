import {
  hasPerformance,
  hasPerformanceObserver,
  supportsEntryType,
} from '../utils/featureDetect.js'
import { readTimingNumber } from '../utils/timingFields.js'

/**
 * Paint collector with optional PerformanceObserver buffering.
 *
 * @returns {{
 *   start: (ctx: { warnings: string[] }) => void,
 *   stop: (ctx: { warnings: string[] }) => import('../schema/types.js').PaintTimingSummary|null,
 *   reset: () => void,
 * }}
 */
export function createPaintCollector() {
  /** @type {PerformanceObserver|null} */
  let observer = null
  /** @type {Map<string, number>} */
  const paints = new Map()
  /** @type {string[]} */
  const localWarnings = []

  /**
   * @param {{ getEntries: () => *[] }} list
   */
  function ingestList(list) {
    const entries = typeof list.getEntries === 'function' ? list.getEntries() : []
    for (const entry of entries) {
      if (entry && typeof entry.name === 'string') {
        const start = readTimingNumber(entry, 'startTime')
        if (start !== null) {
          paints.set(entry.name, start)
        }
      }
    }
  }

  /**
   * Seed paints from performance.getEntriesByType('paint').
   */
  function seedFromBuffer() {
    // `typeof performance?.x` still evaluates the bare identifier, so it throws a
    // ReferenceError when the global is absent. hasPerformance() guards it safely.
    if (!hasPerformance() || typeof performance.getEntriesByType !== 'function') {
      return
    }

    try {
      for (const entry of performance.getEntriesByType('paint')) {
        if (entry && typeof entry.name === 'string') {
          const startTime = readTimingNumber(entry, 'startTime')
          if (startTime !== null) {
            paints.set(entry.name, startTime)
          }
        }
      }
    } catch (error) {
      localWarnings.push(
        `Paint Timing buffer read failed: ${error instanceof Error ? error.message : String(error)}`,
      )
    }
  }

  /**
   * Begin observing paint entries when supported.
   *
   * @param {{ warnings: string[] }} ctx
   */
  function start(ctx) {
    if (!hasPerformance()) {
      ctx.warnings.push('Paint Timing unavailable: performance missing.')
      return
    }

    seedFromBuffer()

    if (!hasPerformanceObserver() || !supportsEntryType('paint')) {
      return
    }

    try {
      observer = new PerformanceObserver((list) => {
        ingestList(list)
      })
      observer.observe({ type: 'paint', buffered: true })
    } catch {
      try {
        observer = new PerformanceObserver((list) => {
          ingestList(list)
        })
        observer.observe({ entryTypes: ['paint'] })
      } catch (error) {
        localWarnings.push(
          `Paint PerformanceObserver unsupported: ${error instanceof Error ? error.message : String(error)}`,
        )
        observer = null
      }
    }
  }

  /**
   * @param {{ warnings: string[] }} ctx
   * @returns {import('../schema/types.js').PaintTimingSummary|null}
   */
  function stop(ctx) {
    if (observer) {
      try {
        observer.disconnect()
      } catch {
        // ignore disconnect failures
      }
      observer = null
    }

    for (const warning of localWarnings) {
      ctx.warnings.push(warning)
    }

    seedFromBuffer()

    if (paints.size === 0) {
      ctx.warnings.push('Paint Timing: no paint entries found.')
      return null
    }

    return {
      firstPaint: paints.has('first-paint')
        ? /** @type {number} */ (paints.get('first-paint'))
        : null,
      firstContentfulPaint: paints.has('first-contentful-paint')
        ? /** @type {number} */ (paints.get('first-contentful-paint'))
        : null,
    }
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
    paints.clear()
    localWarnings.length = 0
  }

  return { start, stop, reset }
}
