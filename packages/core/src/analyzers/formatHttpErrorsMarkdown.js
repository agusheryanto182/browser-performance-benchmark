import { sanitizeMarkdownCode } from '../reporters/escapeMarkdown.js'

/** Maximum failed responses listed before the table is truncated. */
export const MAX_LISTED_HTTP_ERRORS = 20

/**
 * Markdown snippet listing failed responses across all resources.
 *
 * @param {import('../schema/types.js').HttpErrorAnalysis} httpErrors
 * @returns {string}
 */
export function formatHttpErrorsMarkdownSnippet(httpErrors) {
  if (!httpErrors || !Array.isArray(httpErrors.items)) {
    return '## HTTP Errors\n\n_No HTTP error analysis available._\n'
  }

  const lines = ['## HTTP Errors', '']

  if (httpErrors.count === 0) {
    lines.push('_No failed responses detected (HTTP status >= 400)._', '')
  } else {
    lines.push(
      `**${httpErrors.count} failed response(s)** — ${httpErrors.apiCount} API-like, ${httpErrors.resourceCount} other resource(s).`,
      '',
      `| Status | Kind | Resource |`,
      `| ---: | --- | --- |`,
    )

    const shown = httpErrors.items.slice(0, MAX_LISTED_HTTP_ERRORS)
    for (const item of shown) {
      const kind = item.kind || item.initiatorType || 'resource'
      lines.push(
        `| ${item.responseStatus} | ${sanitizeMarkdownCode(kind)} | \`${sanitizeMarkdownCode(item.name)}\` |`,
      )
    }

    lines.push('')
    if (httpErrors.items.length > shown.length) {
      lines.push(`_Showing ${shown.length} of ${httpErrors.items.length} failed responses._`, '')
    }
  }

  if (httpErrors.opaqueCount > 0) {
    lines.push(
      `> Note: ${httpErrors.opaqueCount} of ${httpErrors.total} resource(s) expose no HTTP status (opaque cross-origin) and cannot be checked for failure.`,
      '',
    )
  }

  return lines.join('\n')
}
