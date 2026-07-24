/**
 * CompareOptions defaults and normalization.
 *
 * Regression rule for higher-is-worse metrics:
 * delta > absoluteThreshold AND (percent is null OR percent >= percentThreshold).
 *
 * @typedef {object} CompareOptions
 * @property {number} [absoluteThreshold=0] Minimum absolute increase to count as regression.
 * @property {number} [percentThreshold=5] Minimum percent increase to count as regression.
 * @property {string} [comparedAt] ISO timestamp override (tests / reproducible reports).
 */

/**
 * @param {CompareOptions} [options]
 * @returns {{ absoluteThreshold: number, percentThreshold: number, comparedAt: string }}
 */
export function normalizeCompareOptions(options = {}) {
  const absoluteThreshold =
    typeof options.absoluteThreshold === 'number' && Number.isFinite(options.absoluteThreshold)
      ? Math.max(0, options.absoluteThreshold)
      : 0

  const percentThreshold =
    typeof options.percentThreshold === 'number' && Number.isFinite(options.percentThreshold)
      ? Math.max(0, options.percentThreshold)
      : 5

  const comparedAt =
    typeof options.comparedAt === 'string' && options.comparedAt.trim()
      ? options.comparedAt.trim()
      : new Date().toISOString()

  return { absoluteThreshold, percentThreshold, comparedAt }
}
