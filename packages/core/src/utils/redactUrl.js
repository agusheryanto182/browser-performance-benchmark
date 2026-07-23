/**
 * Optionally strip query/hash from URLs for safer reports.
 *
 * @param {string} name Resource name / URL.
 * @param {boolean} redact Whether to redact.
 * @returns {string}
 */
export function maybeRedactUrl(name, redact) {
  if (!redact || typeof name !== 'string' || name.length === 0) {
    return name
  }

  try {
    // Absolute URLs
    const url = new URL(name)
    url.search = ''
    url.hash = ''
    return url.toString()
  } catch {
    // Relative or non-URL strings: strip ? and # manually.
    return name.replace(/[?#].*$/, '')
  }
}
