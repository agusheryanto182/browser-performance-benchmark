/**
 * Schema 1.5.0 smoke: HTTP errors, unknown sizes, and the recording window.
 *
 * Demonstrates on a synthetic resource set why each addition exists — a broken static
 * asset the network analysis cannot show, and API responses whose sizes are withheld.
 *
 * Run: node packages/core/examples/schema15-honesty.mjs
 */

import {
  analyzeHttpErrors,
  analyzeNetwork,
  analyzeWindowCoverage,
  formatHttpErrorsMarkdownSnippet,
  formatNetworkMarkdownSnippet,
  SCHEMA_VERSION,
  VERSION,
} from '../src/index.js'

console.log(`browser-performance-benchmark@${VERSION} schema=${SCHEMA_VERSION}`)

/** Same shape a cross-origin SPA produces: sizes withheld, one broken asset. */
const resources = [
  {
    name: 'https://app.example/static/vendor.js',
    initiatorType: 'script',
    startTime: 150,
    duration: 26,
    transferSize: 1514823,
    encodedBodySize: 1514523,
    decodedBodySize: 1514523,
    fetchStart: 150,
    responseEnd: 176,
    responseStatus: 200,
  },
  {
    name: 'https://api.example/admin/notifications?page=1',
    initiatorType: 'xmlhttprequest',
    startTime: 5300,
    duration: 446,
    transferSize: 0,
    encodedBodySize: 0,
    decodedBodySize: 0,
    fetchStart: 5300,
    responseEnd: 5746,
    responseStatus: 200,
  },
  {
    name: 'https://api.example/admin/reports/config',
    initiatorType: 'xmlhttprequest',
    startTime: 5400,
    duration: 350,
    transferSize: 0,
    encodedBodySize: 0,
    decodedBodySize: 0,
    fetchStart: 5400,
    responseEnd: 5750,
    responseStatus: 404,
  },
  {
    name: 'https://app.example/favicon/favicon_48x48.png',
    initiatorType: 'img',
    startTime: 5500,
    duration: 326,
    transferSize: 1852,
    encodedBodySize: 1552,
    decodedBodySize: 1552,
    fetchStart: 5500,
    responseEnd: 5826,
    responseStatus: 404,
  },
]

const network = analyzeNetwork(resources)
console.log('\n--- network ---')
console.log(`unknownSizeCount: ${network.unknownSizeCount} of ${network.count}`)
console.log(`largest: ${network.largest?.name ?? 'null (no measurable size)'}`)
console.log(formatNetworkMarkdownSnippet(network))

console.log('--- httpErrors ---')
console.log(formatHttpErrorsMarkdownSnippet(analyzeHttpErrors(resources)))

// The bundle loaded at 150 ms predates a session started at 5 s: it is buffered, not measured.
console.log('--- recording window [5000, 6000] ---')
console.log(JSON.stringify(analyzeWindowCoverage(resources, { startTime: 5000, endTime: 6000 })))
