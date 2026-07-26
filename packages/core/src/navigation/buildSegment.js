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
