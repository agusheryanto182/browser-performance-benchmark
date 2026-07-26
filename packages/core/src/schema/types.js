/**
 * JSDoc typedefs for result documents.
 * Kept as a types-only module (no runtime exports required).
 *
 * @typedef {object} RecordingWindow
 * @property {number} startTime `performance.now()` when start() ran (document time origin).
 * @property {number} endTime `performance.now()` when stop() ran (document time origin).
 * @property {number} durationMs endTime - startTime.
 * @property {number} resourcesBefore Resources already buffered before the window opened.
 * @property {number} resourcesInside Resources that started within the window.
 * @property {number} resourcesAfter Resources that started after the window closed.
 *
 * @typedef {object} BenchmarkMeta
 * @property {string} createdAt ISO timestamp when stop() produced the snapshot.
 * @property {number} durationMs Elapsed collection time in milliseconds.
 * @property {string[]} warnings Non-fatal collection issues.
 * @property {string} [userAgent]
 * @property {string} [url]
 * @property {string} [title]
 * @property {RecordingWindow} [recording] Present when performance.now() drove the clock.
 *
 * @typedef {object} NavigationTimingSummary
 * @property {number|null} startTime
 * @property {number|null} duration
 * @property {number|null} unloadEventStart
 * @property {number|null} unloadEventEnd
 * @property {number|null} redirectStart
 * @property {number|null} redirectEnd
 * @property {number|null} fetchStart
 * @property {number|null} domainLookupStart
 * @property {number|null} domainLookupEnd
 * @property {number|null} connectStart
 * @property {number|null} connectEnd
 * @property {number|null} secureConnectionStart
 * @property {number|null} requestStart
 * @property {number|null} responseStart
 * @property {number|null} responseEnd
 * @property {number|null} domInteractive
 * @property {number|null} domContentLoadedEventStart
 * @property {number|null} domContentLoadedEventEnd
 * @property {number|null} domComplete
 * @property {number|null} loadEventStart
 * @property {number|null} loadEventEnd
 * @property {string|null} type
 * @property {number|null} transferSize
 * @property {number|null} encodedBodySize
 * @property {number|null} decodedBodySize
 *
 * @typedef {object} PaintTimingSummary
 * @property {number|null} firstPaint
 * @property {number|null} firstContentfulPaint
 *
 * @typedef {object} ResourceEntryNormalized
 * @property {string} name
 * @property {string} initiatorType
 * @property {number} startTime
 * @property {number} duration
 * @property {number} transferSize
 * @property {number} encodedBodySize
 * @property {number} decodedBodySize
 * @property {number} fetchStart
 * @property {number} responseEnd
 * @property {string} [nextHopProtocol]
 * @property {number} [responseStatus] HTTP status when Resource Timing exposes it.
 * @property {string} [deliveryType] Chrome Resource Timing deliveryType (`cache` when known).
 * @property {string} [contentEncoding] Best-effort Content-Encoding when exposed on the entry.
 *
 * @typedef {object} CacheAnalysis
 * @property {{ memory: number, disk: number, network: number, unknown: number }} counts
 * @property {number} total
 * @property {string} heuristic Short note describing the detection limits.
 *
 * @typedef {object} CompressionAnalysis
 * @property {{ gzip: number, brotli: number, deflate: number, none: number, unknown: number }} counts
 * @property {number} total
 * @property {number} encodedBodySizeTotal
 * @property {number} decodedBodySizeTotal
 * @property {string} heuristic Short note describing the detection limits.
 *
 * @typedef {object} BundleSizeTotals
 * @property {number} count
 * @property {number} transferSize
 * @property {number} encodedBodySize
 * @property {number} decodedBodySize
 *
 * @typedef {object} BundleLargest
 * @property {string} name
 * @property {'js'|'css'} kind
 * @property {number} transferSize
 * @property {number} encodedBodySize
 * @property {number} decodedBodySize
 *
 * @typedef {object} BundleAnalysis
 * @property {BundleSizeTotals} js
 * @property {BundleSizeTotals} css
 * @property {BundleSizeTotals} totals
 * @property {BundleLargest|null} largest
 * @property {number} unknownSizeCount Resources classified as JS/CSS with all sizes 0.
 *
 * @typedef {object} NetworkApiSummary
 * @property {string} name
 * @property {'fetch'|'xhr'|'other'} kind
 * @property {number} duration
 * @property {number} transferSize
 * @property {number} encodedBodySize
 * @property {number} decodedBodySize
 * @property {number|null} responseStatus
 *
 * @typedef {object} NetworkTotals
 * @property {number} duration
 * @property {number} transferSize
 * @property {number} encodedBodySize
 * @property {number} decodedBodySize
 *
 * @typedef {object} NetworkAnalysis
 * @property {number} count
 * @property {number} fetchCount
 * @property {number} xhrCount
 * @property {number} otherCount
 * @property {NetworkTotals} totals
 * @property {NetworkApiSummary|null} slowest
 * @property {NetworkApiSummary|null} largest
 * @property {Record<string, number>} statusCounts
 * @property {number} unknownStatusCount
 * @property {number} unknownSizeCount API responses whose sizes are all 0 (size unknown).
 *
 * @typedef {object} HttpErrorEntry
 * @property {string} name
 * @property {string} initiatorType
 * @property {number} responseStatus
 * @property {'fetch'|'xhr'|'other'|null} kind Null when the resource is not API-like.
 * @property {number} startTime
 *
 * @typedef {object} HttpErrorAnalysis
 * @property {number} count Failed responses (status >= 400) across all resources.
 * @property {number} apiCount Failed responses classified as API-like.
 * @property {number} resourceCount Failed responses that are static resources.
 * @property {number} opaqueCount Resources exposing no HTTP status (cannot be checked).
 * @property {number} total Resources inspected.
 * @property {Record<string, number>} statusCounts
 * @property {HttpErrorEntry[]} items
 *
 * @typedef {object} NavigationSegmentResult
 * @property {string} label
 * @property {number} startTime
 * @property {number} endTime
 * @property {number} durationMs
 * @property {ResourceEntryNormalized[]} resources
 * @property {BundleAnalysis} bundles
 * @property {NetworkAnalysis} network
 * @property {CacheAnalysis} cache
 * @property {CompressionAnalysis} compression
 * @property {HttpErrorAnalysis} httpErrors
 * @property {string[]} warnings
 *
 * @typedef {object} BenchmarkResult
 * @property {string} schemaVersion
 * @property {BenchmarkMeta} meta
 * @property {NavigationTimingSummary} [navigation]
 * @property {PaintTimingSummary} [paint]
 * @property {ResourceEntryNormalized[]} resources
 * @property {BundleAnalysis} bundles
 * @property {NetworkAnalysis} network
 * @property {CacheAnalysis} cache
 * @property {CompressionAnalysis} compression
 * @property {HttpErrorAnalysis} httpErrors
 * @property {NavigationSegmentResult[]} navigations
 */

export {}
