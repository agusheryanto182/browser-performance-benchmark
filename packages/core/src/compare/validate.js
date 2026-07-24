/**
 * Validate BenchmarkResult inputs and schema major compatibility.
 */

import { InvalidResultError, SchemaMismatchError } from '../errors/index.js'

/**
 * @param {unknown} value
 * @param {string} side `before` or `after`
 * @returns {asserts value is import('../schema/types.js').BenchmarkResult}
 */
export function assertValidResult(value, side) {
  if (!value || typeof value !== 'object') {
    throw new InvalidResultError(`${side} must be a BenchmarkResult object.`, side)
  }

  const result = /** @type {Record<string, unknown>} */ (value)
  if (typeof result.schemaVersion !== 'string' || !result.schemaVersion) {
    throw new InvalidResultError(
      `${side}.schemaVersion must be a non-empty string.`,
      `${side}.schemaVersion`,
    )
  }

  if (!result.meta || typeof result.meta !== 'object') {
    throw new InvalidResultError(`${side}.meta must be an object.`, `${side}.meta`)
  }
}

/**
 * Parse SemVer-like major from a schema version string.
 *
 * @param {string} version
 * @returns {number|null}
 */
export function parseMajorVersion(version) {
  const match = /^(\d+)/.exec(String(version || ''))
  if (!match) return null
  return Number(match[1])
}

/**
 * Require matching major schema versions (minor/patch may differ).
 *
 * @param {string} beforeVersion
 * @param {string} afterVersion
 * @returns {void}
 */
export function assertCompatibleSchemas(beforeVersion, afterVersion) {
  const beforeMajor = parseMajorVersion(beforeVersion)
  const afterMajor = parseMajorVersion(afterVersion)

  if (beforeMajor === null || afterMajor === null) {
    throw new SchemaMismatchError(
      `Unable to parse schema versions for compare (before=${beforeVersion}, after=${afterVersion}).`,
      { before: beforeVersion, after: afterVersion },
    )
  }

  if (beforeMajor !== afterMajor) {
    throw new SchemaMismatchError(
      `Schema major version mismatch: before=${beforeVersion}, after=${afterVersion}.`,
      { before: beforeVersion, after: afterVersion },
    )
  }
}
