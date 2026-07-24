/**
 * Markdown formatter for ComparisonResult (pure / Node-safe).
 *
 * @param {import('./compare.js').ComparisonResult} comparison
 * @param {{ title?: string }} [options]
 * @returns {string}
 */
export function formatComparisonMarkdown(comparison, options = {}) {
  if (!comparison || typeof comparison !== 'object') {
    throw new TypeError('formatComparisonMarkdown requires a ComparisonResult object.')
  }

  const title =
    typeof options.title === 'string' && options.title.trim()
      ? options.title.trim()
      : 'Performance comparison'

  const lines = [
    `# ${title}`,
    '',
    '## Summary',
    '',
    `| Field | Value |`,
    `| --- | --- |`,
    `| Comparison schema | ${comparison.schemaVersion} |`,
    `| Before schema | ${comparison.beforeSchemaVersion} |`,
    `| After schema | ${comparison.afterSchemaVersion} |`,
    `| Regressions | ${comparison.summary.regressionCount} |`,
    `| Improvements | ${comparison.summary.improvementCount} |`,
    `| Unchanged | ${comparison.summary.unchangedCount} |`,
    `| Has regressions | ${comparison.summary.hasRegressions ? 'yes' : 'no'} |`,
    `| Absolute threshold | ${comparison.meta.absoluteThreshold} |`,
    `| Percent threshold | ${comparison.meta.percentThreshold}% |`,
    '',
  ]

  if (comparison.meta.warnings?.length) {
    lines.push('### Warnings', '')
    for (const warning of comparison.meta.warnings) {
      lines.push(`- ${warning}`)
    }
    lines.push('')
  }

  lines.push(
    '## Metrics',
    '',
    `| Key | Before | After | Delta | % | Status |`,
    `| --- | ---: | ---: | ---: | ---: | --- |`,
  )

  for (const metric of comparison.metrics) {
    lines.push(
      `| \`${metric.key}\` | ${fmt(metric.before)} | ${fmt(metric.after)} | ${fmt(metric.delta)} | ${fmtPercent(metric.percent)} | ${metric.status} |`,
    )
  }
  lines.push('')

  if (comparison.regressions.length > 0) {
    lines.push('## Regressions', '')
    for (const metric of comparison.regressions) {
      lines.push(
        `- **${metric.label}** (\`${metric.key}\`): ${fmt(metric.before)} → ${fmt(metric.after)} (${fmt(metric.delta)}, ${fmtPercent(metric.percent)})`,
      )
    }
    lines.push('')
  }

  const { added, removed, changed } = comparison.resources
  lines.push('## Resources', '')
  lines.push(`- Added: ${added.length}`)
  lines.push(`- Removed: ${removed.length}`)
  lines.push(`- Changed: ${changed.length}`, '')

  if (added.length) {
    lines.push('### Added', '')
    for (const name of added) lines.push(`- \`${name}\``)
    lines.push('')
  }
  if (removed.length) {
    lines.push('### Removed', '')
    for (const name of removed) lines.push(`- \`${name}\``)
    lines.push('')
  }
  if (changed.length) {
    lines.push('### Changed', '', `| Name | Duration Δ | Transfer Δ |`, `| --- | ---: | ---: |`)
    for (const row of changed) {
      lines.push(`| \`${row.name}\` | ${fmt(row.durationDelta)} | ${fmt(row.transferSizeDelta)} |`)
    }
    lines.push('')
  }

  return lines.join('\n').trimEnd() + '\n'
}

/**
 * @param {number|null|undefined} value
 * @returns {string}
 */
function fmt(value) {
  return value === null || value === undefined ? '_n/a_' : String(value)
}

/**
 * @param {number|null|undefined} value
 * @returns {string}
 */
function fmtPercent(value) {
  if (value === null || value === undefined) return '_n/a_'
  return `${value.toFixed(1)}%`
}
