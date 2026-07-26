/**
 * Generic Markdown report generator (pure / Node-safe).
 * Assembles analyzer snippets into a full human-readable document.
 */

import { normalizeReportOptions } from './reportOptions.js'
import { buildMarkdownBody, resolveReportTitle } from './sections.js'
import { escapeMarkdownText } from './escapeMarkdown.js'

/**
 * @param {import('../schema/types.js').BenchmarkResult} result
 * @param {import('./reportOptions.js').ReportOptions} [options]
 * @returns {string}
 */
export function generateMarkdown(result, options = {}) {
  if (!result || typeof result !== 'object') {
    throw new TypeError('generateMarkdown requires a BenchmarkResult object.')
  }

  const opts = normalizeReportOptions(options)
  const title = resolveReportTitle(result, opts.title)
  const body = buildMarkdownBody(result, opts)

  return [`# ${escapeMarkdownText(title)}`, '', body].join('\n').trimEnd() + '\n'
}
