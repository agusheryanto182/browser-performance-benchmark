/**
 * Playwright adapter public exports.
 */

export { PAGE_RUNNER_IIFE, REPO_ROOT } from './paths.js'
export { assertRunnerBuilt, injectRunner, collectBenchmarkOnPage } from './collectOnPage.js'
export {
  DEFAULT_RESOURCE_TIMING_BUFFER_SIZE,
  loadPlaywright,
  runBenchmarkForUrl,
} from './runUrl.js'
export { assertExpectedUrl, isSameTarget, normalizeTarget } from './urlGuard.js'
