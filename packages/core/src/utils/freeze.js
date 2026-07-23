/**
 * Deep-freeze a plain JSON-like value for immutable snapshots.
 *
 * @template T
 * @param {T} value
 * @returns {T}
 */
export function deepFreeze(value) {
  if (value === null || typeof value !== 'object') {
    return value
  }

  Object.freeze(value)

  for (const key of Object.keys(value)) {
    const child = /** @type {Record<string, unknown>} */ (value)[key]
    if (child !== null && typeof child === 'object' && !Object.isFrozen(child)) {
      deepFreeze(child)
    }
  }

  return value
}
