/**
 * Standalone HTML report generator (pure / Node-safe).
 * Escapes all dynamic text. No external CSS/JS dependencies.
 */

import { normalizeReportOptions } from './reportOptions.js'
import { resolveReportTitle } from './sections.js'
import { escapeHtml } from './htmlEscape.js'
import {
  formatBundlesHtml,
  formatCacheHtml,
  formatCompressionHtml,
  formatHttpErrorsHtml,
  formatMetaHtml,
  formatNavigationHtml,
  formatNavigationsHtml,
  formatNetworkHtml,
  formatPaintHtml,
  formatResourcesHtml,
} from './htmlSections.js'

/**
 * Minimal embedded stylesheet — readable print-friendly report.
 */
const REPORT_CSS = `
:root { color-scheme: light; }
body { font-family: Georgia, "Times New Roman", serif; margin: 2rem auto; max-width: 52rem; padding: 0 1rem; color: #1a1a1a; line-height: 1.45; background: #f7f5f0; }
h1 { font-size: 1.75rem; margin-bottom: 0.25rem; }
h2 { font-size: 1.2rem; margin-top: 1.75rem; border-bottom: 1px solid #ccc; padding-bottom: 0.25rem; }
h3 { font-size: 1rem; }
table { border-collapse: collapse; width: 100%; margin: 0.75rem 0; font-size: 0.95rem; background: #fff; }
th, td { border: 1px solid #d0ccc4; padding: 0.35rem 0.5rem; text-align: left; vertical-align: top; }
th { background: #ebe6dc; font-weight: 600; width: 40%; }
.muted { color: #666; font-style: italic; }
.note { color: #444; font-size: 0.9rem; }
@media print { body { background: #fff; } }
`.trim()

/**
 * @param {import('../schema/types.js').BenchmarkResult} result
 * @param {ReturnType<typeof normalizeReportOptions>} opts
 * @returns {string}
 */
function buildHtmlBody(result, opts) {
  const parts = [
    formatMetaHtml(result),
    formatNavigationHtml(result.navigation),
    formatPaintHtml(result.paint),
    formatBundlesHtml(result.bundles),
    formatNetworkHtml(result.network),
    formatCacheHtml(result.cache),
    formatCompressionHtml(result.compression),
    formatHttpErrorsHtml(result.httpErrors),
  ]

  if (opts.includeNavigations) {
    parts.push(formatNavigationsHtml(result.navigations))
  }

  if (opts.includeResources) {
    parts.push(formatResourcesHtml(result.resources, opts.maxResources))
  }

  return parts.join('\n')
}

/**
 * @param {import('../schema/types.js').BenchmarkResult} result
 * @param {import('./reportOptions.js').ReportOptions} [options]
 * @returns {string}
 */
export function generateHTML(result, options = {}) {
  if (!result || typeof result !== 'object') {
    throw new TypeError('generateHTML requires a BenchmarkResult object.')
  }

  const opts = normalizeReportOptions(options)
  const title = resolveReportTitle(result, opts.title)
  const body = buildHtmlBody(result, opts)

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}</title>
<style>
${REPORT_CSS}
</style>
</head>
<body>
<header>
<h1>${escapeHtml(title)}</h1>
</header>
<main>
${body}
</main>
</body>
</html>
`
}

export { escapeHtml }
