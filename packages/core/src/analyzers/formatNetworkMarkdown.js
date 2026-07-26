import { sanitizeMarkdownCode } from '../reporters/escapeMarkdown.js'

/**
 * Markdown snippet for the network section.
 * Hook for future full reporters (Phase 7) — not a complete report generator.
 *
 * @param {import('../schema/types.js').NetworkAnalysis} network
 * @returns {string}
 */
export function formatNetworkMarkdownSnippet(network) {
  if (!network || !network.totals) {
    return '## Network\n\n_No network analysis available._\n'
  }

  const lines = [
    '## Network (API-like)',
    '',
    `| Metric | Value |`,
    `| --- | ---: |`,
    `| Count | ${network.count} |`,
    `| Fetch | ${network.fetchCount} |`,
    `| XHR | ${network.xhrCount} |`,
    `| Other (path heuristic) | ${network.otherCount} |`,
    `| Total duration (ms) | ${network.totals.duration} |`,
    `| Total transfer | ${network.totals.transferSize} |`,
    '',
  ]

  if (network.slowest) {
    lines.push(
      `**Slowest:** \`${sanitizeMarkdownCode(network.slowest.name)}\` (${network.slowest.kind}, ${network.slowest.duration} ms)`,
      '',
    )
  } else {
    lines.push('_No API-like requests detected._', '')
  }

  if (network.largest) {
    lines.push(
      `**Largest response:** \`${sanitizeMarkdownCode(network.largest.name)}\` (transfer ${network.largest.transferSize})`,
      '',
    )
  }

  if (network.unknownStatusCount > 0) {
    lines.push(
      `> Note: ${network.unknownStatusCount} API request(s) have unknown HTTP status (Resource Timing often omits status).`,
      '',
    )
  }

  return lines.join('\n')
}
