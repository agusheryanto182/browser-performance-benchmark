import { readSize } from './bundleAnalyzer.js'

/** Static asset extensions that should not be classified as APIs. */
const STATIC_EXTENSIONS = [
  '.js',
  '.mjs',
  '.cjs',
  '.css',
  '.map',
  '.png',
  '.jpg',
  '.jpeg',
  '.gif',
  '.svg',
  '.webp',
  '.avif',
  '.ico',
  '.woff',
  '.woff2',
  '.ttf',
  '.eot',
  '.mp4',
  '.webm',
  '.mp3',
  '.wav',
  '.pdf',
]

/**
 * @param {string} name
 * @returns {string}
 */
function extractPath(name) {
  if (!name) {
    return ''
  }

  try {
    return new URL(name, 'https://example.invalid').pathname
  } catch {
    return name.split('?')[0].split('#')[0]
  }
}

/**
 * @param {string} path
 * @returns {boolean}
 */
function looksLikeStaticAsset(path) {
  const lower = path.toLowerCase()
  return STATIC_EXTENSIONS.some((ext) => lower.endsWith(ext))
}

/**
 * Path heuristics for API-like URLs (ADR-0001 style).
 *
 * @param {string} path
 * @returns {boolean}
 */
export function pathLooksLikeApi(path) {
  const lower = path.toLowerCase()
  if (
    lower.includes('/api/') ||
    lower.endsWith('/api') ||
    lower.includes('/graphql') ||
    lower.includes('/rest/')
  ) {
    return true
  }
  // Versioned API segments: /v1/, /v2/, ...
  return /\/v\d+\//.test(lower)
}

/**
 * Classify a resource as an API-like network call.
 *
 * Rules (deterministic, documented):
 * 1. initiatorType `xmlhttprequest` → `xhr`
 * 2. initiatorType `fetch` → `fetch`
 * 3. Else if path matches API heuristics and is not a static asset → `other`
 * 4. Otherwise → not an API (`null`)
 *
 * @param {import('../schema/types.js').ResourceEntryNormalized} resource
 * @returns {'fetch'|'xhr'|'other'|null}
 */
export function classifyNetworkKind(resource) {
  const initiator = (resource.initiatorType || '').toLowerCase()
  const path = extractPath(resource.name)

  if (initiator === 'xmlhttprequest') {
    return 'xhr'
  }
  if (initiator === 'fetch') {
    return 'fetch'
  }

  if (looksLikeStaticAsset(path)) {
    return null
  }

  if (pathLooksLikeApi(path)) {
    return 'other'
  }

  return null
}

/**
 * @param {import('../schema/types.js').ResourceEntryNormalized} resource
 * @param {'fetch'|'xhr'|'other'} kind
 * @returns {import('../schema/types.js').NetworkApiSummary}
 */
function toApiSummary(resource, kind) {
  return {
    name: resource.name,
    kind,
    duration: typeof resource.duration === 'number' ? resource.duration : 0,
    transferSize: readSize(resource.transferSize),
    encodedBodySize: readSize(resource.encodedBodySize),
    decodedBodySize: readSize(resource.decodedBodySize),
    // Opaque cross-origin responses report responseStatus 0 (no Timing-Allow-Origin);
    // treat 0/negatives as unavailable so they bucket under `unknown`, not `"0"`.
    responseStatus:
      typeof resource.responseStatus === 'number' && resource.responseStatus > 0
        ? resource.responseStatus
        : null,
  }
}

/**
 * Best-effort byte size for ranking, preferring transfer over body sizes.
 * Returns 0 when Resource Timing exposed nothing (opaque cross-origin).
 *
 * @param {import('../schema/types.js').NetworkApiSummary} api
 * @returns {number}
 */
function sizeRank(api) {
  return api.transferSize || api.encodedBodySize || api.decodedBodySize
}

/**
 * Analyze API-oriented network activity from normalized resources.
 * Pure function — safe in Node and browsers.
 *
 * @param {import('../schema/types.js').ResourceEntryNormalized[]} resources
 * @returns {import('../schema/types.js').NetworkAnalysis}
 */
export function analyzeNetwork(resources) {
  const list = Array.isArray(resources) ? resources : []

  /** @type {import('../schema/types.js').NetworkApiSummary[]} */
  const apis = []
  const statusCounts = /** @type {Record<string, number>} */ ({})

  for (const resource of list) {
    const kind = classifyNetworkKind(resource)
    if (!kind) {
      continue
    }

    const summary = toApiSummary(resource, kind)
    apis.push(summary)

    const statusKey = summary.responseStatus === null ? 'unknown' : String(summary.responseStatus)
    statusCounts[statusKey] = (statusCounts[statusKey] || 0) + 1
  }

  /** @type {import('../schema/types.js').NetworkApiSummary|null} */
  let slowest = null
  /** @type {import('../schema/types.js').NetworkApiSummary|null} */
  let largest = null
  let unknownSizeCount = 0

  for (const api of apis) {
    if (!slowest || api.duration > slowest.duration) {
      slowest = api
    }

    const size = sizeRank(api)
    if (size === 0) {
      // Cross-origin responses without Timing-Allow-Origin report 0 bytes. Their size is
      // unknown, not zero — never let one win `largest` on a tie of unmeasurable values.
      unknownSizeCount += 1
      continue
    }

    if (!largest || size > sizeRank(largest)) {
      largest = api
    }
  }

  return {
    count: apis.length,
    fetchCount: apis.filter((a) => a.kind === 'fetch').length,
    xhrCount: apis.filter((a) => a.kind === 'xhr').length,
    otherCount: apis.filter((a) => a.kind === 'other').length,
    totals: {
      duration: apis.reduce((sum, a) => sum + a.duration, 0),
      transferSize: apis.reduce((sum, a) => sum + a.transferSize, 0),
      encodedBodySize: apis.reduce((sum, a) => sum + a.encodedBodySize, 0),
      decodedBodySize: apis.reduce((sum, a) => sum + a.decodedBodySize, 0),
    },
    slowest,
    largest,
    statusCounts,
    unknownStatusCount: statusCounts.unknown || 0,
    unknownSizeCount,
  }
}
