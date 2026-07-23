/**
 * Markdown snippet for cache analysis.
 *
 * @param {import('../schema/types.js').CacheAnalysis} cache
 * @returns {string}
 */
export function formatCacheMarkdownSnippet(cache) {
  if (!cache) {
    return '## Cache\n\n_No cache analysis available._\n'
  }

  return [
    '## Cache',
    '',
    `| Disposition | Count |`,
    `| --- | ---: |`,
    `| Memory | ${cache.counts.memory} |`,
    `| Disk | ${cache.counts.disk} |`,
    `| Network | ${cache.counts.network} |`,
    `| Unknown | ${cache.counts.unknown} |`,
    `| Total | ${cache.total} |`,
    '',
    `> ${cache.heuristic}`,
    '',
  ].join('\n')
}
