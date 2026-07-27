/**
 * Launch Chromium (optional storageState) and collect a BenchmarkResult for a URL.
 */

import { collectBenchmarkOnPage } from './collectOnPage.js'
import { assertExpectedUrl } from './urlGuard.js'

/**
 * Resource Timing entries the browser should keep. Chrome's default is 250; a page that
 * loads more than that drops the rest *before* any in-page code can read them, which
 * understates every count and byte total in the report with no warning.
 */
export const DEFAULT_RESOURCE_TIMING_BUFFER_SIZE = 5000

/**
 * @typedef {object} RunUrlOptions
 * @property {string} url
 * @property {string} [storageState] Path to Playwright storageState JSON (auth cookies).
 * @property {'load'|'domcontentloaded'|'networkidle'|'commit'} [waitUntil='networkidle']
 * @property {number} [settleMs=500]
 * @property {object} [benchmarkOptions]
 * @property {boolean} [headless=true]
 * @property {number} [resourceTimingBufferSize=5000] Browser-side Resource Timing buffer.
 * @property {boolean} [allowRedirect=false] Skip the landed-URL check.
 * @property {string} [expectUrl] Expected landing URL when a redirect is intended.
 */

/**
 * Dynamically import playwright (optional dependency).
 *
 * @returns {Promise<typeof import('playwright')>}
 */
export async function loadPlaywright() {
  try {
    return await import('playwright')
  } catch {
    throw new Error(
      'Playwright is not installed. Run `npm install` and `npx playwright install chromium`.',
    )
  }
}

/**
 * Headless (or headed) navigation + in-page benchmark collection.
 *
 * @param {RunUrlOptions} options
 * @returns {Promise<object>} BenchmarkResult
 */
export async function runBenchmarkForUrl(options) {
  if (!options?.url || typeof options.url !== 'string') {
    throw new Error('runBenchmarkForUrl requires options.url')
  }

  const bufferSize =
    typeof options.resourceTimingBufferSize === 'number' && options.resourceTimingBufferSize > 0
      ? Math.floor(options.resourceTimingBufferSize)
      : DEFAULT_RESOURCE_TIMING_BUFFER_SIZE

  const pw = await loadPlaywright()
  const browser = await pw.chromium.launch({ headless: options.headless !== false })

  try {
    const context = await browser.newContext(
      options.storageState ? { storageState: options.storageState } : {},
    )

    // Must run before the document loads — raising the buffer afterwards cannot bring
    // back entries the browser has already discarded.
    await context.addInitScript((size) => {
      if (typeof performance?.setResourceTimingBufferSize === 'function') {
        performance.setResourceTimingBufferSize(size)
      }
    }, bufferSize)

    const page = await context.newPage()
    const response = await page.goto(options.url, {
      waitUntil: options.waitUntil || 'networkidle',
    })

    const status = response ? response.status() : null
    if (status !== null && status >= 400) {
      throw new Error(
        `Benchmark aborted: ${options.url} responded with HTTP ${status}. Measuring an error page would corrupt a before/after comparison.`,
      )
    }

    assertExpectedUrl({
      requested: options.url,
      actual: page.url(),
      expectUrl: options.expectUrl,
      allowRedirect: options.allowRedirect === true,
    })

    const result = await collectBenchmarkOnPage(page, {
      settleMs: options.settleMs,
      benchmarkOptions: options.benchmarkOptions,
    })

    await context.close()
    return result
  } finally {
    await browser.close()
  }
}
