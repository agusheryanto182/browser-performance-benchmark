import { sanitizeMarkdownCode } from '../reporters/escapeMarkdown.js'

/**
 * Markdown snippet for the bundles section.
 * Not a full report generator (Phase 7) — a reusable hook for future reporters.
 *
 * @param {import('../schema/types.js').BundleAnalysis} bundles
 * @returns {string}
 */
export function formatBundlesMarkdownSnippet(bundles) {
  if (!bundles || !bundles.js || !bundles.css || !bundles.totals) {
    return '## Bundles\n\n_No bundle analysis available._\n'
  }

  const lines = [
    '## Bundles',
    '',
    `| Kind | Count | Transfer | Encoded | Decoded |`,
    `| --- | ---: | ---: | ---: | ---: |`,
    `| JS | ${bundles.js.count} | ${bundles.js.transferSize} | ${bundles.js.encodedBodySize} | ${bundles.js.decodedBodySize} |`,
    `| CSS | ${bundles.css.count} | ${bundles.css.transferSize} | ${bundles.css.encodedBodySize} | ${bundles.css.decodedBodySize} |`,
    `| Total | ${bundles.totals.count} | ${bundles.totals.transferSize} | ${bundles.totals.encodedBodySize} | ${bundles.totals.decodedBodySize} |`,
    '',
  ]

  if (bundles.largest) {
    lines.push(
      `**Largest:** \`${sanitizeMarkdownCode(bundles.largest.name)}\` (${bundles.largest.kind}, transfer ${bundles.largest.transferSize})`,
      '',
    )
  } else {
    lines.push('_No JS/CSS bundles detected._', '')
  }

  if (bundles.unknownSizeCount > 0) {
    lines.push(
      `> Note: ${bundles.unknownSizeCount} bundle resource(s) reported 0 sizes (often cross-origin without Timing-Allow-Origin).`,
      '',
    )
  }

  return lines.join('\n')
}
