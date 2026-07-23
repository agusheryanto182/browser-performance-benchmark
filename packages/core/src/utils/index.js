/**
 * Shared utilities.
 */

export { normalizeLabel } from './normalizeLabel.js'
export { VERSION, PACKAGE_NAME, PHASE, PHASE_STATUS } from './packageInfo.js'
export {
  hasPerformance,
  hasPerformanceObserver,
  getSupportedEntryTypes,
  supportsEntryType,
} from './featureDetect.js'
export { resolveOptions } from './options.js'
export { deepFreeze } from './freeze.js'
export { maybeRedactUrl } from './redactUrl.js'
export { readTimingNumber, readTimingString } from './timingFields.js'
