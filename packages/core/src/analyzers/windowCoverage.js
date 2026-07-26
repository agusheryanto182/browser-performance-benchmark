/**
 * Split resources by whether they fall inside a recording window.
 *
 * `start()` seeds the collector from the existing Resource Timing buffer, so a result
 * routinely contains page-load activity that happened *before* recording began. Without
 * this split, `meta.durationMs` and the resource timeline look like the same window when
 * they are not.
 *
 * Both bounds and `resource.startTime` share the document time origin
 * (`performance.now()`), so they are directly comparable.
 *
 * @param {import('../schema/types.js').ResourceEntryNormalized[]} resources
 * @param {{ startTime: number, endTime: number }} window
 * @returns {{ before: number, inside: number, after: number }}
 */
export function analyzeWindowCoverage(resources, window) {
  const list = Array.isArray(resources) ? resources : []
  const startTime = readTime(window?.startTime)
  const endTime = readTime(window?.endTime)

  let before = 0
  let inside = 0
  let after = 0

  for (const resource of list) {
    const start = readTime(resource?.startTime)

    if (start < startTime) {
      before += 1
    } else if (start > endTime) {
      after += 1
    } else {
      inside += 1
    }
  }

  return { before, inside, after }
}

/**
 * @param {unknown} value
 * @returns {number}
 */
function readTime(value) {
  return typeof value === 'number' && Number.isFinite(value) ? value : 0
}
