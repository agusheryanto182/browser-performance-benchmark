/**
 * Classify a resource as a JS or CSS "bundle" candidate.
 * Uses initiatorType first, then URL path extension.
 *
 * @param {import('../schema/types.js').ResourceEntryNormalized} resource
 * @returns {'js'|'css'|null}
 */
export function classifyBundleKind(resource) {
  const initiator = (resource.initiatorType || '').toLowerCase()
  const path = extractPath(resource.name).toLowerCase()

  if (
    initiator === 'script' ||
    path.endsWith('.js') ||
    path.endsWith('.mjs') ||
    path.endsWith('.cjs')
  ) {
    return 'js'
  }

  if (
    initiator === 'css' ||
    path.endsWith('.css') ||
    (initiator === 'link' && path.endsWith('.css'))
  ) {
    return 'css'
  }

  // link without clear extension is not counted as a bundle here
  return null
}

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
 * Safe non-negative size reader. Missing/invalid → 0.
 *
 * @param {unknown} value
 * @returns {number}
 */
export function readSize(value) {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : 0
}

/**
 * @returns {import('../schema/types.js').BundleSizeTotals}
 */
function emptyTotals() {
  return {
    count: 0,
    transferSize: 0,
    encodedBodySize: 0,
    decodedBodySize: 0,
  }
}

/**
 * Analyze JS/CSS bundle sizes from normalized resources.
 * Pure function — safe in Node and browsers.
 *
 * @param {import('../schema/types.js').ResourceEntryNormalized[]} resources
 * @returns {import('../schema/types.js').BundleAnalysis}
 */
export function analyzeBundles(resources) {
  const list = Array.isArray(resources) ? resources : []
  const js = emptyTotals()
  const css = emptyTotals()
  let unknownSizeCount = 0

  /** @type {import('../schema/types.js').BundleLargest|null} */
  let largest = null

  for (const resource of list) {
    const kind = classifyBundleKind(resource)
    if (!kind) {
      continue
    }

    const transferSize = readSize(resource.transferSize)
    const encodedBodySize = readSize(resource.encodedBodySize)
    const decodedBodySize = readSize(resource.decodedBodySize)

    // Cross-origin often hides sizes as 0 — track for report honesty.
    if (transferSize === 0 && encodedBodySize === 0 && decodedBodySize === 0) {
      unknownSizeCount += 1
    }

    const bucket = kind === 'js' ? js : css
    bucket.count += 1
    bucket.transferSize += transferSize
    bucket.encodedBodySize += encodedBodySize
    bucket.decodedBodySize += decodedBodySize

    // Prefer transferSize for "largest", then encoded, then decoded.
    const rank = transferSize || encodedBodySize || decodedBodySize
    const largestRank =
      largest == null
        ? -1
        : largest.transferSize || largest.encodedBodySize || largest.decodedBodySize

    if (rank > largestRank) {
      largest = {
        name: resource.name,
        kind,
        transferSize,
        encodedBodySize,
        decodedBodySize,
      }
    }
  }

  return {
    js,
    css,
    totals: {
      count: js.count + css.count,
      transferSize: js.transferSize + css.transferSize,
      encodedBodySize: js.encodedBodySize + css.encodedBodySize,
      decodedBodySize: js.decodedBodySize + css.decodedBodySize,
    },
    largest,
    unknownSizeCount,
  }
}
