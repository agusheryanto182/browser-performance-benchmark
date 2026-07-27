/**
 * Guard against benchmarking the wrong page.
 *
 * An expired `storageState` does not fail loudly: the app simply redirects to a login
 * or 404 page and the run produces a perfectly healthy-looking report for a page that
 * is not under test. Compared against an older baseline that measured the real page,
 * that reads as a large improvement. Comparing the landed URL with the requested one
 * turns the silent failure into an error.
 */

/**
 * Reduce a URL to the parts that decide whether it is the same target:
 * origin + pathname, ignoring a trailing slash, query string and hash.
 *
 * @param {string} value
 * @returns {string|null} Null when the value cannot be parsed.
 */
export function normalizeTarget(value) {
  if (typeof value !== 'string' || !value) {
    return null
  }

  try {
    const parsed = new URL(value)
    const path = parsed.pathname.replace(/\/+$/, '')
    return `${parsed.origin}${path}`
  } catch {
    return null
  }
}

/**
 * @param {string} requested
 * @param {string} actual
 * @returns {boolean} True when both URLs point at the same page.
 */
export function isSameTarget(requested, actual) {
  const a = normalizeTarget(requested)
  const b = normalizeTarget(actual)

  // Unparseable input is not evidence of a mismatch — do not fail a run over it.
  if (a === null || b === null) {
    return true
  }

  return a === b
}

/**
 * Throw when the browser landed somewhere other than the requested page.
 *
 * @param {object} params
 * @param {string} params.requested URL passed to the runner.
 * @param {string} params.actual URL the page settled on.
 * @param {string} [params.expectUrl] Explicit expected landing URL, when a redirect is intended.
 * @param {boolean} [params.allowRedirect=false] Skip the check entirely.
 * @returns {void}
 */
export function assertExpectedUrl({ requested, actual, expectUrl, allowRedirect = false }) {
  if (allowRedirect) {
    return
  }

  const target = expectUrl || requested
  if (isSameTarget(target, actual)) {
    return
  }

  throw new Error(
    `Benchmark aborted: requested ${target} but the page landed on ${actual}. ` +
      'This usually means the session expired (stale --storage-state) or the route redirected. ' +
      'Measuring the landing page instead would silently corrupt a before/after comparison. ' +
      'Pass --expect-url <url> when the redirect is intended, or --allow-redirect to skip this check.',
  )
}
