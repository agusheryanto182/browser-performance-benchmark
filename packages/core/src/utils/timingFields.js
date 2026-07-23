/**
 * Read a numeric timing field; missing values become null.
 *
 * @param {*} entry
 * @param {string} key
 * @returns {number|null}
 */
export function readTimingNumber(entry, key) {
  if (!entry || typeof entry !== 'object') {
    return null
  }

  const value = /** @type {Record<string, unknown>} */ (entry)[key]
  return typeof value === 'number' && Number.isFinite(value) ? value : null
}

/**
 * Read a string field; missing values become null.
 *
 * @param {*} entry
 * @param {string} key
 * @returns {string|null}
 */
export function readTimingString(entry, key) {
  if (!entry || typeof entry !== 'object') {
    return null
  }

  const value = /** @type {Record<string, unknown>} */ (entry)[key]
  return typeof value === 'string' ? value : null
}
