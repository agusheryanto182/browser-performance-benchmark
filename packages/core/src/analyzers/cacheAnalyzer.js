/**
 * Best-effort cache disposition from Resource Timing fields.
 *
 * Documented heuristics (not guaranteed across browsers):
 * 1. `deliveryType === 'cache'` (Chrome) → memory if duration ≤ 5ms, else disk
 * 2. `transferSize > 0` → network
 * 3. `transferSize === 0` and body size > 0 → memory if duration ≤ 5ms, else disk
 * 4. Otherwise → unknown (common for cross-origin without Timing-Allow-Origin)
 *
 * @param {import('../schema/types.js').ResourceEntryNormalized} resource
 * @returns {'memory'|'disk'|'network'|'unknown'}
 */
export function classifyCacheDisposition(resource) {
  const transferSize = positiveSize(resource.transferSize)
  const encodedBodySize = positiveSize(resource.encodedBodySize)
  const decodedBodySize = positiveSize(resource.decodedBodySize)
  const duration = typeof resource.duration === 'number' ? resource.duration : 0
  const deliveryType =
    typeof resource.deliveryType === 'string' ? resource.deliveryType.toLowerCase() : ''

  if (deliveryType === 'cache') {
    return duration <= MEMORY_CACHE_MAX_MS ? 'memory' : 'disk'
  }

  if (transferSize > 0) {
    return 'network'
  }

  const hasBody = encodedBodySize > 0 || decodedBodySize > 0
  if (hasBody) {
    return duration <= MEMORY_CACHE_MAX_MS ? 'memory' : 'disk'
  }

  return 'unknown'
}

/** Duration threshold (ms) used to prefer memory over disk for cached responses. */
export const MEMORY_CACHE_MAX_MS = 5

/**
 * @param {unknown} value
 * @returns {number}
 */
function positiveSize(value) {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : 0
}

/**
 * Aggregate cache dispositions across resources.
 *
 * @param {import('../schema/types.js').ResourceEntryNormalized[]} resources
 * @returns {import('../schema/types.js').CacheAnalysis}
 */
export function analyzeCache(resources) {
  const list = Array.isArray(resources) ? resources : []
  const counts = { memory: 0, disk: 0, network: 0, unknown: 0 }

  for (const resource of list) {
    const disposition = classifyCacheDisposition(resource)
    counts[disposition] += 1
  }

  return {
    counts,
    total: list.length,
    heuristic:
      'Best-effort from transferSize/encodedBodySize/duration/deliveryType. Cross-origin often yields unknown.',
  }
}
