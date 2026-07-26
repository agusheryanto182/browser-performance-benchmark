/**
 * Markdown escaping helpers — the Markdown/Notion reporters render
 * page-controlled strings (document.title, URLs, user agent, warnings, resource
 * names), so they must be neutralized just like `escapeHtml` does for the HTML
 * reporter. Without this, a `|` or newline corrupts tables and injected block
 * syntax (headings, list items, raw HTML) leaks into the report body.
 */

/**
 * Escape a value for safe inclusion in Markdown text: table cells, list items,
 * and inline prose. Collapses newlines (so a value cannot break out of its row
 * or inject block-level syntax) and escapes backslash, pipe, and backtick.
 *
 * @param {unknown} value
 * @returns {string}
 */
export function escapeMarkdownText(value) {
  return String(value ?? '')
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, ' ')
    .replace(/([|`])/g, '\\$1')
}

/**
 * Sanitize a value for inclusion INSIDE a Markdown code span (`` `…` ``), where
 * backslash escapes do not apply. Replaces backticks and pipes (which would end
 * the span or break a table cell) and collapses newlines.
 *
 * @param {unknown} value
 * @returns {string}
 */
export function sanitizeMarkdownCode(value) {
  return String(value ?? '')
    .replace(/\r?\n/g, ' ')
    .replace(/[`|]/g, ' ')
}
