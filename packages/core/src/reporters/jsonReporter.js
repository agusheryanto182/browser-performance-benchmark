/**
 * Structured JSON reporter (pure / Node-safe).
 *
 * @param {import('../schema/types.js').BenchmarkResult} result
 * @param {boolean} [pretty=true]
 * @returns {string}
 */
export function generateJSON(result, pretty = true) {
  if (!result || typeof result !== 'object') {
    throw new TypeError('generateJSON requires a BenchmarkResult object.')
  }
  return pretty ? JSON.stringify(result, null, 2) : JSON.stringify(result)
}
