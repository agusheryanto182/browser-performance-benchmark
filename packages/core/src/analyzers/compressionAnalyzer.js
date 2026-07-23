/**
 * Best-effort compression detection.
 *
 * Prefer explicit `contentEncoding` when present.
 * Otherwise infer from encoded vs decoded body sizes:
 * - encoded >= decoded (and both > 0) → none
 * - encoded < decoded → unknown algorithm (cannot distinguish gzip vs brotli from sizes alone)
 * - missing sizes → unknown
 *
 * @param {import('../schema/types.js').ResourceEntryNormalized} resource
 * @returns {'gzip'|'brotli'|'deflate'|'none'|'unknown'}
 */
export function classifyCompression(resource) {
  const encoding =
    typeof resource.contentEncoding === 'string'
      ? resource.contentEncoding.toLowerCase().trim()
      : ''

  if (encoding) {
    if (encoding.includes('br') || encoding.includes('brotli')) {
      return 'brotli'
    }
    if (encoding.includes('gzip') || encoding === 'x-gzip') {
      return 'gzip'
    }
    if (encoding.includes('deflate')) {
      return 'deflate'
    }
    if (encoding === 'identity' || encoding === 'none') {
      return 'none'
    }
    return 'unknown'
  }

  const encoded = positiveSize(resource.encodedBodySize)
  const decoded = positiveSize(resource.decodedBodySize)

  if (encoded === 0 && decoded === 0) {
    return 'unknown'
  }

  if (encoded > 0 && decoded > 0) {
    if (encoded >= decoded) {
      return 'none'
    }
    // Compressed, but algorithm unknown without Content-Encoding.
    return 'unknown'
  }

  return 'unknown'
}

/**
 * @param {unknown} value
 * @returns {number}
 */
function positiveSize(value) {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : 0
}

/**
 * Aggregate compression classifications across resources.
 *
 * @param {import('../schema/types.js').ResourceEntryNormalized[]} resources
 * @returns {import('../schema/types.js').CompressionAnalysis}
 */
export function analyzeCompression(resources) {
  const list = Array.isArray(resources) ? resources : []
  const counts = { gzip: 0, brotli: 0, deflate: 0, none: 0, unknown: 0 }

  let encodedTotal = 0
  let decodedTotal = 0

  for (const resource of list) {
    const kind = classifyCompression(resource)
    counts[kind] += 1
    encodedTotal += positiveSize(resource.encodedBodySize)
    decodedTotal += positiveSize(resource.decodedBodySize)
  }

  return {
    counts,
    total: list.length,
    encodedBodySizeTotal: encodedTotal,
    decodedBodySizeTotal: decodedTotal,
    heuristic:
      'Uses contentEncoding when present; otherwise compares encodedBodySize vs decodedBodySize. gzip vs brotli cannot be inferred from sizes alone → unknown.',
  }
}
