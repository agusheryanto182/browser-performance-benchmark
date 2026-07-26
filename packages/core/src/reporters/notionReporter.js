/**
 * Notion-paste-friendly Markdown reporter (pure / Node-safe).
 *
 * Differences from generic Markdown:
 * - Leading callout for paste hints
 * - Divider before analysis sections
 * - Avoids HTML; sticks to headings, tables, and blockquotes Notion accepts
 */

import { normalizeReportOptions } from './reportOptions.js'
import { buildMarkdownBody, resolveReportTitle } from './sections.js'
import { escapeMarkdownText } from './escapeMarkdown.js'

/**
 * @param {import('../schema/types.js').BenchmarkResult} result
 * @param {import('./reportOptions.js').ReportOptions} [options]
 * @returns {string}
 */
export function generateNotion(result, options = {}) {
  if (!result || typeof result !== 'object') {
    throw new TypeError('generateNotion requires a BenchmarkResult object.')
  }

  const opts = normalizeReportOptions(options)
  const title = resolveReportTitle(result, opts.title)
  const body = buildMarkdownBody(result, opts)

  return (
    [
      `# ${escapeMarkdownText(title)}`,
      '',
      '> Paste this report into Notion. Tables and callouts map cleanly from Markdown.',
      '',
      '---',
      '',
      body,
    ]
      .join('\n')
      .trimEnd() + '\n'
  )
}
