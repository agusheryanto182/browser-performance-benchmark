/**
 * Markdown snippet for compression analysis.
 *
 * @param {import('../schema/types.js').CompressionAnalysis} compression
 * @returns {string}
 */
export function formatCompressionMarkdownSnippet(compression) {
  if (!compression) {
    return '## Compression\n\n_No compression analysis available._\n'
  }

  return [
    '## Compression',
    '',
    `| Encoding | Count |`,
    `| --- | ---: |`,
    `| gzip | ${compression.counts.gzip} |`,
    `| brotli | ${compression.counts.brotli} |`,
    `| deflate | ${compression.counts.deflate} |`,
    `| none | ${compression.counts.none} |`,
    `| unknown | ${compression.counts.unknown} |`,
    `| Total | ${compression.total} |`,
    '',
    `Encoded total: ${compression.encodedBodySizeTotal} · Decoded total: ${compression.decodedBodySizeTotal}`,
    '',
    `> ${compression.heuristic}`,
    '',
  ].join('\n')
}
