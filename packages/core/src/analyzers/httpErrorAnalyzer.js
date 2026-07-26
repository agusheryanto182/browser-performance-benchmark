import { classifyNetworkKind } from './networkAnalyzer.js'

/** Lowest HTTP status treated as a failed response. */
export const HTTP_ERROR_MIN_STATUS = 400

/**
 * Classify a resource by whether its HTTP status is a failure.
 *
 * Resource Timing reports `responseStatus` 0 (or omits it) for opaque cross-origin
 * responses, so a missing status is `unknown` — never assumed successful.
 *
 * @param {import('../schema/types.js').ResourceEntryNormalized} resource
 * @returns {'error'|'ok'|'unknown'}
 */
export function classifyHttpStatus(resource) {
  const status = resource?.responseStatus

  if (typeof status !== 'number' || !Number.isFinite(status) || status <= 0) {
    return 'unknown'
  }

  return status >= HTTP_ERROR_MIN_STATUS ? 'error' : 'ok'
}

/**
 * Collect failed responses across **all** resources, not just API-like ones.
 *
 * The network analyzer only classifies API-shaped requests, so a broken image,
 * stylesheet, or font would otherwise never appear in a report.
 *
 * @param {import('../schema/types.js').ResourceEntryNormalized[]} resources
 * @returns {import('../schema/types.js').HttpErrorAnalysis}
 */
export function analyzeHttpErrors(resources) {
  const list = Array.isArray(resources) ? resources : []

  /** @type {import('../schema/types.js').HttpErrorEntry[]} */
  const items = []
  const statusCounts = /** @type {Record<string, number>} */ ({})
  let opaqueCount = 0

  for (const resource of list) {
    const status = classifyHttpStatus(resource)

    if (status === 'unknown') {
      opaqueCount += 1
      continue
    }

    if (status === 'ok') {
      continue
    }

    const responseStatus = /** @type {number} */ (resource.responseStatus)
    const key = String(responseStatus)
    statusCounts[key] = (statusCounts[key] || 0) + 1

    items.push({
      name: resource.name,
      initiatorType: resource.initiatorType,
      responseStatus,
      // `null` marks a non-API resource (image, stylesheet, font) so readers can tell
      // an application failure from a broken static asset.
      kind: classifyNetworkKind(resource),
      startTime: resource.startTime,
    })
  }

  return {
    count: items.length,
    apiCount: items.filter((item) => item.kind !== null).length,
    resourceCount: items.filter((item) => item.kind === null).length,
    opaqueCount,
    total: list.length,
    statusCounts,
    items,
  }
}
