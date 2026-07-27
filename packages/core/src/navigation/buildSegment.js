import { analyzeBundles } from '../analyzers/bundleAnalyzer.js'
import { analyzeNetwork } from '../analyzers/networkAnalyzer.js'
import { analyzeCache } from '../analyzers/cacheAnalyzer.js'
import { analyzeCompression } from '../analyzers/compressionAnalyzer.js'
import { analyzeHttpErrors } from '../analyzers/httpErrorAnalyzer.js'
import { normalizeLabel } from '../utils/normalizeLabel.js'

/**
 * Filter resources whose startTime falls inside [startTime, endTime].
 *
 * @param {import('../schema/types.js').ResourceEntryNormalized[]} resources
 * @param {number} startTime
 * @param {number} endTime
 * @returns {import('../schema/types.js').ResourceEntryNormalized[]}
 */
export function attributeResourcesInWindow(resources, startTime, endTime) {
  const list = Array.isArray(resources) ? resources : []
  return list.filter((resource) => {
    const t = typeof resource.startTime === 'number' ? resource.startTime : -1
    return t >= startTime && t <= endTime
  })
}

/**
 * Re-attribute already-closed segments against a later, more complete resource list.
 *
 * A PerformanceResourceTiming entry only reaches the timeline once its response has been
 * fully received, so a request that finishes in the last few milliseconds of a segment is
 * not visible when `stopNavigation()` snapshots. That is the segment's *slowest* request
 * far more often than not, which is exactly the one worth measuring. Re-running
 * attribution at `stop()` — when those entries have landed — recovers them without asking
 * callers to wait or changing the synchronous public API.
 *
 * @param {import('../schema/types.js').NavigationSegmentResult[]} segments
 * @param {import('../schema/types.js').ResourceEntryNormalized[]} resources
 * @returns {import('../schema/types.js').NavigationSegmentResult[]}
 */
export function rebuildNavigationSegments(segments, resources) {
  const list = Array.isArray(segments) ? segments : []
  const finalResources = Array.isArray(resources) ? resources : []

  return list.map((segment) => {
    const rebuilt = buildNavigationSegment({
      label: segment.label,
      startTime: segment.startTime,
      endTime: segment.endTime,
      resources: finalResources,
      warnings: segment.warnings,
    })

    // Never let a re-run lose rows: a capped collector may have evicted an early entry
    // that the original snapshot still holds.
    if (rebuilt.resources.length < segment.resources.length) {
      return segment
    }

    return rebuilt
  })
}

/**
 * Build a NavigationSegmentResult for one SPA transition.
 *
 * @param {object} params
 * @param {string} [params.label]
 * @param {number} params.startTime
 * @param {number} params.endTime
 * @param {import('../schema/types.js').ResourceEntryNormalized[]} params.resources
 * @param {string[]} [params.warnings]
 * @returns {import('../schema/types.js').NavigationSegmentResult}
 */
export function buildNavigationSegment({
  label = '',
  startTime,
  endTime,
  resources,
  warnings = [],
}) {
  const attributed = attributeResourcesInWindow(resources, startTime, endTime)
  const durationMs = Math.max(0, endTime - startTime)

  return {
    label: normalizeLabel(label) || 'navigation',
    startTime,
    endTime,
    durationMs,
    resources: attributed,
    bundles: analyzeBundles(attributed),
    network: analyzeNetwork(attributed),
    cache: analyzeCache(attributed),
    compression: analyzeCompression(attributed),
    httpErrors: analyzeHttpErrors(attributed),
    warnings: [...warnings],
  }
}
