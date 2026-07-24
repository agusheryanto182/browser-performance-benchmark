/**
 * Single-metric delta helpers for compare().
 */

/**
 * @typedef {'regression'|'improvement'|'unchanged'|'added'|'removed'|'unknown'} DiffStatus
 *
 * @typedef {object} MetricDiff
 * @property {string} key Stable dotted key (e.g. `paint.firstContentfulPaint`).
 * @property {string} label Human-readable label.
 * @property {number|null} before
 * @property {number|null} after
 * @property {number|null} delta after - before when both numeric
 * @property {number|null} percent Percent change when before > 0
 * @property {DiffStatus} status
 * @property {boolean} higherIsWorse
 */

/**
 * @param {unknown} value
 * @returns {number|null}
 */
export function toNumberOrNull(value) {
  return typeof value === 'number' && Number.isFinite(value) ? value : null
}

/**
 * Read a dotted path from an object (`a.b.c`).
 *
 * @param {unknown} root
 * @param {string} path
 * @returns {unknown}
 */
export function readPath(root, path) {
  if (!root || typeof root !== 'object') return undefined
  const parts = path.split('.')
  /** @type {unknown} */
  let current = root
  for (const part of parts) {
    if (!current || typeof current !== 'object') return undefined
    current = /** @type {Record<string, unknown>} */ (current)[part]
  }
  return current
}

/**
 * Build a MetricDiff for one stable key.
 *
 * @param {object} params
 * @param {string} params.key
 * @param {string} params.label
 * @param {number|null} params.before
 * @param {number|null} params.after
 * @param {boolean} params.higherIsWorse
 * @param {{ absoluteThreshold: number, percentThreshold: number }} params.thresholds
 * @returns {MetricDiff}
 */
export function buildMetricDiff({ key, label, before, after, higherIsWorse, thresholds }) {
  if (before === null && after === null) {
    return {
      key,
      label,
      before,
      after,
      delta: null,
      percent: null,
      status: 'unknown',
      higherIsWorse,
    }
  }

  if (before === null && after !== null) {
    return {
      key,
      label,
      before,
      after,
      delta: null,
      percent: null,
      status: 'added',
      higherIsWorse,
    }
  }

  if (before !== null && after === null) {
    return {
      key,
      label,
      before,
      after,
      delta: null,
      percent: null,
      status: 'removed',
      higherIsWorse,
    }
  }

  const delta = /** @type {number} */ (after) - /** @type {number} */ (before)
  const percent =
    /** @type {number} */ (before) !== 0
      ? (delta / Math.abs(/** @type {number} */ (before))) * 100
      : null

  /** @type {DiffStatus} */
  let status
  if (delta === 0) {
    status = 'unchanged'
  } else if (higherIsWorse) {
    const isRegression =
      delta > thresholds.absoluteThreshold &&
      (percent === null || percent >= thresholds.percentThreshold)
    const isImprovement =
      delta < -thresholds.absoluteThreshold &&
      (percent === null || Math.abs(percent) >= thresholds.percentThreshold)
    if (isRegression) status = 'regression'
    else if (isImprovement) status = 'improvement'
    else status = 'unchanged'
  } else {
    // higherIsWorse=false: increases are improvements (e.g. memory-cache hits).
    const isImprovement =
      delta > thresholds.absoluteThreshold &&
      (percent === null || percent >= thresholds.percentThreshold)
    const isRegression =
      delta < -thresholds.absoluteThreshold &&
      (percent === null || Math.abs(percent) >= thresholds.percentThreshold)
    if (isImprovement) status = 'improvement'
    else if (isRegression) status = 'regression'
    else status = 'unchanged'
  }

  return {
    key,
    label,
    before,
    after,
    delta,
    percent,
    status,
    higherIsWorse,
  }
}
