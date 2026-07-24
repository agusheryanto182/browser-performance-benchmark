/**
 * Normalize ReportOptions with stable defaults.
 * Reporters are pure — options only affect which sections are rendered.
 *
 * @typedef {object} ReportOptions
 * @property {string} [title] Report heading override.
 * @property {boolean} [includeResources=false] List individual resources (can be large).
 * @property {boolean} [includeNavigations=true] Include SPA navigation segments.
 * @property {number} [maxResources=50] Cap when includeResources is true.
 */

/**
 * @param {ReportOptions} [options]
 * @returns {{ title: string|null, includeResources: boolean, includeNavigations: boolean, maxResources: number }}
 */
export function normalizeReportOptions(options = {}) {
  const maxResources =
    typeof options.maxResources === 'number' && options.maxResources >= 0
      ? Math.floor(options.maxResources)
      : 50

  return {
    title: typeof options.title === 'string' && options.title.trim() ? options.title.trim() : null,
    includeResources: options.includeResources === true,
    includeNavigations: options.includeNavigations !== false,
    maxResources,
  }
}
