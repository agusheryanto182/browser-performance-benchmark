/**
 * Launch Chromium (optional storageState) and collect a BenchmarkResult for a URL.
 */

import { collectBenchmarkOnPage } from './collectOnPage.js'

/**
 * @typedef {object} RunUrlOptions
 * @property {string} url
 * @property {string} [storageState] Path to Playwright storageState JSON (auth cookies).
 * @property {'load'|'domcontentloaded'|'networkidle'|'commit'} [waitUntil='networkidle']
 * @property {number} [settleMs=500]
 * @property {object} [benchmarkOptions]
 * @property {boolean} [headless=true]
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

  const pw = await loadPlaywright()
  const browser = await pw.chromium.launch({ headless: options.headless !== false })

  try {
    const context = await browser.newContext(
      options.storageState ? { storageState: options.storageState } : {},
    )
    const page = await context.newPage()
    await page.goto(options.url, {
      waitUntil: options.waitUntil || 'networkidle',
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
