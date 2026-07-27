/**
 * Shared Markdown section builders for full reports.
 * Reuses analyzer snippet formatters so tables stay consistent.
 */

import { formatBundlesMarkdownSnippet } from '../analyzers/formatBundlesMarkdown.js'
import { formatNetworkMarkdownSnippet } from '../analyzers/formatNetworkMarkdown.js'
import { formatCacheMarkdownSnippet } from '../analyzers/formatCacheMarkdown.js'
import { formatCompressionMarkdownSnippet } from '../analyzers/formatCompressionMarkdown.js'
import { formatHttpErrorsMarkdownSnippet } from '../analyzers/formatHttpErrorsMarkdown.js'
import { escapeMarkdownText, sanitizeMarkdownCode } from './escapeMarkdown.js'

/**
 * Build the report title line.
 *
 * @param {import('../schema/types.js').BenchmarkResult} result
 * @param {string|null} titleOverride
 * @returns {string}
 */
export function resolveReportTitle(result, titleOverride) {
  if (titleOverride) return titleOverride
  const url = result?.meta?.url
  if (url) return `Performance benchmark — ${url}`
  return 'Performance benchmark report'
}

/**
 * Meta overview as a Markdown table.
 *
 * @param {import('../schema/types.js').BenchmarkResult} result
 * @returns {string}
 */
export function formatMetaMarkdown(result) {
  const meta = result.meta || {}
  const warnings = Array.isArray(meta.warnings) ? meta.warnings : []

  const lines = [
    '## Meta',
    '',
    `| Field | Value |`,
    `| --- | --- |`,
    `| Schema | ${result.schemaVersion ?? '_unknown_'} |`,
    `| Created | ${meta.createdAt ?? '_n/a_'} |`,
    `| Duration (ms) | ${meta.durationMs ?? '_n/a_'} |`,
    `| URL | ${meta.url ? `\`${sanitizeMarkdownCode(meta.url)}\`` : '_n/a_'} |`,
    `| Title | ${meta.title == null ? '_n/a_' : escapeMarkdownText(meta.title)} |`,
    `| User agent | ${meta.userAgent ? `\`${sanitizeMarkdownCode(meta.userAgent)}\`` : '_n/a_'} |`,
    `| Resources | ${Array.isArray(result.resources) ? result.resources.length : 0} |`,
    `| SPA navigations | ${Array.isArray(result.navigations) ? result.navigations.length : 0} |`,
    '',
  ]

  const recording = meta.recording
  if (recording) {
    lines.push(
      `Recording window: ${formatMs(recording.startTime)} → ${formatMs(recording.endTime)} (page time origin).`,
      '',
      `${recording.resourcesInside} resource(s) started inside the window; ${recording.resourcesBefore} were already buffered before it and ${recording.resourcesAfter} started after it.`,
      '',
    )
  }

  if (warnings.length > 0) {
    lines.push('### Warnings', '')
    for (const warning of warnings) {
      lines.push(`- ${escapeMarkdownText(warning)}`)
    }
    lines.push('')
  }

  return lines.join('\n')
}

/**
 * Round a millisecond timestamp for display without pretending to sub-ms accuracy.
 *
 * @param {number} value
 * @returns {string}
 */
function formatMs(value) {
  return `${Math.round(typeof value === 'number' && Number.isFinite(value) ? value : 0)} ms`
}

/**
 * Key Navigation Timing fields.
 *
 * @param {import('../schema/types.js').NavigationTimingSummary|undefined} navigation
 * @returns {string}
 */
export function formatNavigationMarkdown(navigation) {
  if (!navigation) {
    return '## Navigation Timing\n\n_No navigation timing available._\n'
  }

  const rows = [
    ['Type', navigation.type],
    // Time to first byte — the metric that moves when server-side work changes.
    ['TTFB (responseStart)', navigation.responseStart],
    ['Response end', navigation.responseEnd],
    ['Duration', navigation.duration],
    ['DOM interactive', navigation.domInteractive],
    ['DOM content loaded end', navigation.domContentLoadedEventEnd],
    ['DOM complete', navigation.domComplete],
    ['Load event end', navigation.loadEventEnd],
    ['Transfer size', navigation.transferSize],
  ]

  const lines = ['## Navigation Timing', '', `| Metric | Value |`, `| --- | ---: |`]
  for (const [label, value] of rows) {
    lines.push(`| ${label} | ${value ?? '_n/a_'} |`)
  }
  lines.push('')
  return lines.join('\n')
}

/**
 * Paint Timing summary.
 *
 * @param {import('../schema/types.js').PaintTimingSummary|undefined} paint
 * @returns {string}
 */
export function formatPaintMarkdown(paint) {
  if (!paint) {
    return '## Paint Timing\n\n_No paint timing available._\n'
  }

  return [
    '## Paint Timing',
    '',
    `| Metric | Value (ms) |`,
    `| --- | ---: |`,
    `| First Paint | ${paint.firstPaint ?? '_n/a_'} |`,
    `| First Contentful Paint | ${paint.firstContentfulPaint ?? '_n/a_'} |`,
    '',
  ].join('\n')
}

/**
 * Optional resource list (truncated for readability).
 *
 * @param {import('../schema/types.js').ResourceEntryNormalized[]} resources
 * @param {number} maxResources
 * @returns {string}
 */
export function formatResourcesMarkdown(resources, maxResources) {
  const list = Array.isArray(resources) ? resources : []
  if (list.length === 0) {
    return '## Resources\n\n_No resources collected._\n'
  }

  const shown = list.slice(0, maxResources)
  const lines = [
    '## Resources',
    '',
    `| # | Name | Initiator | Duration | Transfer |`,
    `| ---: | --- | --- | ---: | ---: |`,
  ]

  shown.forEach((entry, index) => {
    const name = entry.name || ''
    const short = name.length > 80 ? `${name.slice(0, 77)}...` : name
    lines.push(
      `| ${index + 1} | \`${sanitizeMarkdownCode(short)}\` | ${escapeMarkdownText(entry.initiatorType ?? '')} | ${entry.duration ?? 0} | ${entry.transferSize ?? 0} |`,
    )
  })

  lines.push('')
  if (list.length > shown.length) {
    lines.push(`_Showing ${shown.length} of ${list.length} resources._`, '')
  }

  return lines.join('\n')
}

/**
 * Compact SPA navigation segments.
 *
 * @param {import('../schema/types.js').NavigationSegmentResult[]} navigations
 * @returns {string}
 */
export function formatNavigationsMarkdown(navigations) {
  const list = Array.isArray(navigations) ? navigations : []
  if (list.length === 0) {
    return '## SPA Navigations\n\n_No SPA navigation segments._\n'
  }

  const lines = [
    '## SPA Navigations',
    '',
    `| Label | Duration (ms) | Resources |`,
    `| --- | ---: | ---: |`,
  ]

  for (const segment of list) {
    const label = segment.label || '(unlabeled)'
    const resourceCount = Array.isArray(segment.resources) ? segment.resources.length : 0
    lines.push(`| ${escapeMarkdownText(label)} | ${segment.durationMs ?? 0} | ${resourceCount} |`)
  }

  lines.push('')
  return lines.join('\n')
}

/**
 * Assemble the shared Markdown body used by Markdown and Notion reporters.
 *
 * @param {import('../schema/types.js').BenchmarkResult} result
 * @param {{ includeResources: boolean, includeNavigations: boolean, maxResources: number }} options
 * @returns {string}
 */
export function buildMarkdownBody(result, options) {
  const parts = [
    formatMetaMarkdown(result),
    formatNavigationMarkdown(result.navigation),
    formatPaintMarkdown(result.paint),
    formatBundlesMarkdownSnippet(result.bundles),
    formatNetworkMarkdownSnippet(result.network),
    formatCacheMarkdownSnippet(result.cache),
    formatCompressionMarkdownSnippet(result.compression),
    formatHttpErrorsMarkdownSnippet(result.httpErrors),
  ]

  if (options.includeNavigations) {
    parts.push(formatNavigationsMarkdown(result.navigations))
  }

  if (options.includeResources) {
    parts.push(formatResourcesMarkdown(result.resources, options.maxResources))
  }

  return parts.join('\n')
}
