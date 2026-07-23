/**
 * Shared string/number helpers.
 * Phase 1 includes a tiny pure helper so the utils layer is testable.
 */

/**
 * Trim and collapse internal whitespace.
 * Useful later for report labels and filenames.
 *
 * @param {unknown} value - Value to normalize.
 * @returns {string} Normalized string, or empty string for nullish input.
 */
export function normalizeLabel(value) {
  if (value === null || value === undefined) {
    return ''
  }

  return String(value).trim().replace(/\s+/g, ' ')
}
