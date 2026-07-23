import { DEFAULT_RESOURCE_CAP } from '../schema/constants.js'

/**
 * @typedef {object} BenchmarkOptions
 * @property {boolean} [collectNavigation=true]
 * @property {boolean} [collectPaint=true]
 * @property {boolean} [collectResources=true]
 * @property {number} [resourceBufferSize]
 * @property {boolean} [redactQueryParams=false]
 */

/**
 * Merge factory + start() options with Phase 2 defaults.
 *
 * @param {BenchmarkOptions} [base]
 * @param {BenchmarkOptions} [override]
 * @returns {Required<Pick<BenchmarkOptions, 'collectNavigation'|'collectPaint'|'collectResources'|'redactQueryParams'>> & { resourceBufferSize: number }}
 */
export function resolveOptions(base = {}, override = {}) {
  const merged = { ...base, ...override }
  const cap = Number(merged.resourceBufferSize)

  return {
    collectNavigation: merged.collectNavigation !== false,
    collectPaint: merged.collectPaint !== false,
    collectResources: merged.collectResources !== false,
    redactQueryParams: merged.redactQueryParams === true,
    resourceBufferSize: Number.isFinite(cap) && cap > 0 ? Math.floor(cap) : DEFAULT_RESOURCE_CAP,
  }
}
