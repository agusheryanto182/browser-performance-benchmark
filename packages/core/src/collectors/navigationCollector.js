import { hasPerformance } from '../utils/featureDetect.js'
import { readTimingNumber, readTimingString } from '../utils/timingFields.js'

/**
 * Collect Navigation Timing (Level 2) into a plain summary.
 * Does not compute business analytics — raw normalized fields only.
 *
 * @param {{ warnings: string[] }} ctx
 * @returns {import('../schema/types.js').NavigationTimingSummary|null}
 */
export function collectNavigationTiming(ctx) {
  if (!hasPerformance() || typeof performance.getEntriesByType !== 'function') {
    ctx.warnings.push('Navigation Timing unavailable: performance.getEntriesByType missing.')
    return null
  }

  let entries
  try {
    entries = performance.getEntriesByType('navigation')
  } catch (error) {
    ctx.warnings.push(
      `Navigation Timing read failed: ${error instanceof Error ? error.message : String(error)}`,
    )
    return null
  }

  const entry = entries && entries.length > 0 ? entries[0] : null
  if (!entry) {
    ctx.warnings.push('Navigation Timing: no navigation entry found.')
    return null
  }

  return {
    startTime: readTimingNumber(entry, 'startTime'),
    duration: readTimingNumber(entry, 'duration'),
    unloadEventStart: readTimingNumber(entry, 'unloadEventStart'),
    unloadEventEnd: readTimingNumber(entry, 'unloadEventEnd'),
    redirectStart: readTimingNumber(entry, 'redirectStart'),
    redirectEnd: readTimingNumber(entry, 'redirectEnd'),
    fetchStart: readTimingNumber(entry, 'fetchStart'),
    domainLookupStart: readTimingNumber(entry, 'domainLookupStart'),
    domainLookupEnd: readTimingNumber(entry, 'domainLookupEnd'),
    connectStart: readTimingNumber(entry, 'connectStart'),
    connectEnd: readTimingNumber(entry, 'connectEnd'),
    secureConnectionStart: readTimingNumber(entry, 'secureConnectionStart'),
    requestStart: readTimingNumber(entry, 'requestStart'),
    responseStart: readTimingNumber(entry, 'responseStart'),
    responseEnd: readTimingNumber(entry, 'responseEnd'),
    domInteractive: readTimingNumber(entry, 'domInteractive'),
    domContentLoadedEventStart: readTimingNumber(entry, 'domContentLoadedEventStart'),
    domContentLoadedEventEnd: readTimingNumber(entry, 'domContentLoadedEventEnd'),
    domComplete: readTimingNumber(entry, 'domComplete'),
    loadEventStart: readTimingNumber(entry, 'loadEventStart'),
    loadEventEnd: readTimingNumber(entry, 'loadEventEnd'),
    type: readTimingString(entry, 'type'),
    transferSize: readTimingNumber(entry, 'transferSize'),
    encodedBodySize: readTimingNumber(entry, 'encodedBodySize'),
    decodedBodySize: readTimingNumber(entry, 'decodedBodySize'),
  }
}
