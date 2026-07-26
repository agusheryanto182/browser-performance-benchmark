/**
 * HTML section builders for the standalone report.
 * Kept separate so htmlReporter.js stays focused and under the size budget.
 */

import { escapeHtml } from './htmlEscape.js'

/**
 * @param {string} label
 * @param {unknown} value
 * @returns {string}
 */
export function row(label, value) {
  const display = value === null || value === undefined || value === '' ? 'n/a' : String(value)
  return `<tr><th>${escapeHtml(label)}</th><td>${escapeHtml(display)}</td></tr>`
}

/**
 * @param {string} heading
 * @param {string} innerHtml
 * @returns {string}
 */
export function section(heading, innerHtml) {
  return `<section>\n<h2>${escapeHtml(heading)}</h2>\n${innerHtml}\n</section>`
}

/**
 * @param {import('../schema/types.js').BenchmarkResult} result
 * @returns {string}
 */
export function formatMetaHtml(result) {
  const meta = result.meta || {}
  const warnings = Array.isArray(meta.warnings) ? meta.warnings : []
  const warningBlock = warnings.length
    ? `<h3>Warnings</h3><ul>${warnings.map((w) => `<li>${escapeHtml(w)}</li>`).join('')}</ul>`
    : ''

  return section(
    'Meta',
    `<table>${[
      row('Schema', result.schemaVersion),
      row('Created', meta.createdAt),
      row('Duration (ms)', meta.durationMs),
      row('URL', meta.url),
      row('Title', meta.title),
      row('User agent', meta.userAgent),
      row('Resources', Array.isArray(result.resources) ? result.resources.length : 0),
      row('SPA navigations', Array.isArray(result.navigations) ? result.navigations.length : 0),
    ].join('')}</table>${warningBlock}`,
  )
}

/**
 * @param {import('../schema/types.js').NavigationTimingSummary|undefined} navigation
 * @returns {string}
 */
export function formatNavigationHtml(navigation) {
  if (!navigation) {
    return section('Navigation Timing', '<p class="muted">No navigation timing available.</p>')
  }
  return section(
    'Navigation Timing',
    `<table>${[
      row('Type', navigation.type),
      row('Duration', navigation.duration),
      row('DOM interactive', navigation.domInteractive),
      row('DOM content loaded end', navigation.domContentLoadedEventEnd),
      row('DOM complete', navigation.domComplete),
      row('Load event end', navigation.loadEventEnd),
      row('Transfer size', navigation.transferSize),
    ].join('')}</table>`,
  )
}

/**
 * @param {import('../schema/types.js').PaintTimingSummary|undefined} paint
 * @returns {string}
 */
export function formatPaintHtml(paint) {
  if (!paint) {
    return section('Paint Timing', '<p class="muted">No paint timing available.</p>')
  }
  return section(
    'Paint Timing',
    `<table>${[
      row('First Paint', paint.firstPaint),
      row('First Contentful Paint', paint.firstContentfulPaint),
    ].join('')}</table>`,
  )
}

/**
 * @param {import('../schema/types.js').BundleAnalysis|undefined} bundles
 * @returns {string}
 */
export function formatBundlesHtml(bundles) {
  if (!bundles || !bundles.js || !bundles.css || !bundles.totals) {
    return section('Bundles', '<p class="muted">No bundle analysis available.</p>')
  }
  const b = bundles
  const largest = b.largest
    ? `<p><strong>Largest:</strong> ${escapeHtml(b.largest.name)} (${escapeHtml(b.largest.kind)}, transfer ${b.largest.transferSize})</p>`
    : '<p class="muted">No JS/CSS bundles detected.</p>'

  return section(
    'Bundles',
    `<table>
<thead><tr><th>Kind</th><th>Count</th><th>Transfer</th><th>Encoded</th><th>Decoded</th></tr></thead>
<tbody>
<tr><td>JS</td><td>${b.js.count}</td><td>${b.js.transferSize}</td><td>${b.js.encodedBodySize}</td><td>${b.js.decodedBodySize}</td></tr>
<tr><td>CSS</td><td>${b.css.count}</td><td>${b.css.transferSize}</td><td>${b.css.encodedBodySize}</td><td>${b.css.decodedBodySize}</td></tr>
<tr><td>Total</td><td>${b.totals.count}</td><td>${b.totals.transferSize}</td><td>${b.totals.encodedBodySize}</td><td>${b.totals.decodedBodySize}</td></tr>
</tbody></table>
${largest}`,
  )
}

/**
 * @param {import('../schema/types.js').NetworkAnalysis|undefined} network
 * @returns {string}
 */
export function formatNetworkHtml(network) {
  if (!network || !network.totals) {
    return section('Network (API-like)', '<p class="muted">No network analysis available.</p>')
  }
  const n = network
  const slowest = n.slowest
    ? `<p><strong>Slowest:</strong> ${escapeHtml(n.slowest.name)} (${escapeHtml(n.slowest.kind)}, ${n.slowest.duration} ms)</p>`
    : '<p class="muted">No API-like requests detected.</p>'
  const largest = n.largest
    ? `<p><strong>Largest:</strong> ${escapeHtml(n.largest.name)} (transfer ${n.largest.transferSize})</p>`
    : ''

  return section(
    'Network (API-like)',
    `<table>${[
      row('Count', n.count),
      row('Fetch', n.fetchCount),
      row('XHR', n.xhrCount),
      row('Other', n.otherCount),
      row('Total duration (ms)', n.totals.duration),
      row('Total transfer', n.totals.transferSize),
    ].join('')}</table>
${slowest}
${largest}`,
  )
}

/**
 * @param {import('../schema/types.js').CacheAnalysis|undefined} cache
 * @returns {string}
 */
export function formatCacheHtml(cache) {
  if (!cache || !cache.counts) {
    return section('Cache', '<p class="muted">No cache analysis available.</p>')
  }
  return section(
    'Cache',
    `<table>${[
      row('Memory', cache.counts.memory),
      row('Disk', cache.counts.disk),
      row('Network', cache.counts.network),
      row('Unknown', cache.counts.unknown),
      row('Total', cache.total),
    ].join('')}</table>
<p class="note">${escapeHtml(cache.heuristic)}</p>`,
  )
}

/**
 * @param {import('../schema/types.js').CompressionAnalysis|undefined} compression
 * @returns {string}
 */
export function formatCompressionHtml(compression) {
  if (!compression) {
    return section('Compression', '<p class="muted">No compression analysis available.</p>')
  }
  const c = compression
  return section(
    'Compression',
    `<table>${[
      row('gzip', c.counts.gzip),
      row('brotli', c.counts.brotli),
      row('deflate', c.counts.deflate),
      row('none', c.counts.none),
      row('unknown', c.counts.unknown),
      row('Total', c.total),
    ].join('')}</table>
<p>Encoded total: ${c.encodedBodySizeTotal} · Decoded total: ${c.decodedBodySizeTotal}</p>
<p class="note">${escapeHtml(c.heuristic)}</p>`,
  )
}

/**
 * @param {import('../schema/types.js').NavigationSegmentResult[]|undefined} navigations
 * @returns {string}
 */
export function formatNavigationsHtml(navigations) {
  const list = Array.isArray(navigations) ? navigations : []
  if (list.length === 0) {
    return section('SPA Navigations', '<p class="muted">No SPA navigation segments.</p>')
  }
  const rows = list
    .map((segment) => {
      const label = segment.label || '(unlabeled)'
      const count = Array.isArray(segment.resources) ? segment.resources.length : 0
      return `<tr><td>${escapeHtml(label)}</td><td>${segment.durationMs ?? 0}</td><td>${count}</td></tr>`
    })
    .join('')
  return section(
    'SPA Navigations',
    `<table><thead><tr><th>Label</th><th>Duration (ms)</th><th>Resources</th></tr></thead><tbody>${rows}</tbody></table>`,
  )
}

/**
 * @param {import('../schema/types.js').ResourceEntryNormalized[]|undefined} resources
 * @param {number} maxResources
 * @returns {string}
 */
export function formatResourcesHtml(resources, maxResources) {
  const list = Array.isArray(resources) ? resources : []
  if (list.length === 0) {
    return section('Resources', '<p class="muted">No resources collected.</p>')
  }
  const shown = list.slice(0, maxResources)
  const rows = shown
    .map((entry, index) => {
      const name = entry.name || ''
      const short = name.length > 80 ? `${name.slice(0, 77)}...` : name
      return `<tr><td>${index + 1}</td><td>${escapeHtml(short)}</td><td>${escapeHtml(entry.initiatorType)}</td><td>${entry.duration ?? 0}</td><td>${entry.transferSize ?? 0}</td></tr>`
    })
    .join('')
  const note =
    list.length > shown.length
      ? `<p class="muted">Showing ${shown.length} of ${list.length} resources.</p>`
      : ''
  return section(
    'Resources',
    `<table><thead><tr><th>#</th><th>Name</th><th>Initiator</th><th>Duration</th><th>Transfer</th></tr></thead><tbody>${rows}</tbody></table>${note}`,
  )
}
