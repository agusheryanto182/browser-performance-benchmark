/**
 * Inject the automation runner IIFE into a Playwright page and drive start/stop.
 * No collection logic here — only injection + orchestration.
 */

import { access } from 'node:fs/promises'
import { PAGE_RUNNER_IIFE } from './paths.js'

/**
 * @typedef {object} RunOnPageOptions
 * @property {number} [settleMs=500] Wait after start before stop (ms).
 * @property {object} [benchmarkOptions] Forwarded to createBenchmark/start.
 */

/**
 * Ensure the page-runner IIFE exists (user must run `npm run build` first).
 *
 * @param {string} [iifePath]
 * @returns {Promise<string>}
 */
export async function assertRunnerBuilt(iifePath = PAGE_RUNNER_IIFE) {
  try {
    await access(iifePath)
    return iifePath
  } catch {
    throw new Error(`Page runner IIFE missing at ${iifePath}. Run \`npm run build\` first.`)
  }
}

/**
 * Inject runner script into the page (idempotent if already present).
 *
 * @param {import('playwright').Page} page
 * @param {string} [iifePath]
 * @returns {Promise<void>}
 */
export async function injectRunner(page, iifePath = PAGE_RUNNER_IIFE) {
  const built = await assertRunnerBuilt(iifePath)
  const hasApi = await page.evaluate(() => Boolean(window.__BPB_RUNNER__))
  if (!hasApi) {
    await page.addScriptTag({ path: built })
  }
}

/**
 * Start collection, wait, stop, return BenchmarkResult JSON-compatible object.
 *
 * @param {import('playwright').Page} page
 * @param {RunOnPageOptions} [options]
 * @returns {Promise<object>}
 */
export async function collectBenchmarkOnPage(page, options = {}) {
  const settleMs = typeof options.settleMs === 'number' ? Math.max(0, options.settleMs) : 500
  const benchmarkOptions = options.benchmarkOptions || {}

  await injectRunner(page)

  const started = await page.evaluate((opts) => window.__BPB_RUNNER__.start(opts), benchmarkOptions)
  if (!started?.ok) {
    throw new Error(started?.error || 'Failed to start benchmark in page.')
  }

  if (settleMs > 0) {
    await page.waitForTimeout(settleMs)
  }

  const stopped = await page.evaluate(() => window.__BPB_RUNNER__.stop())
  if (!stopped?.ok || !stopped.result) {
    throw new Error(stopped?.error || 'Failed to stop benchmark in page.')
  }

  return stopped.result
}
