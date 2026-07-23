/**
 * Feature detection helpers for browser Performance APIs.
 * Prefer detection over user-agent sniffing.
 */

/**
 * @returns {boolean}
 */
export function hasPerformance() {
  return typeof performance !== 'undefined' && performance !== null
}

/**
 * @returns {boolean}
 */
export function hasPerformanceObserver() {
  return typeof PerformanceObserver !== 'undefined'
}

/**
 * Safely list supported entry types when the browser exposes them.
 *
 * @returns {string[]|null}
 */
export function getSupportedEntryTypes() {
  if (!hasPerformanceObserver()) {
    return null
  }

  try {
    // Some environments expose this as a static property.
    const types = PerformanceObserver.supportedEntryTypes
    return types ? Array.from(types) : null
  } catch {
    return null
  }
}

/**
 * @param {string} entryType
 * @returns {boolean}
 */
export function supportsEntryType(entryType) {
  const supported = getSupportedEntryTypes()
  if (!supported) {
    // Unknown support matrix — allow attempt; collectors catch failures.
    return true
  }
  return supported.includes(entryType)
}
