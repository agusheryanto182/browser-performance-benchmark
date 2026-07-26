/**
 * Automation page runner — MAIN-world IIFE for Playwright/CLI.
 * Exposes window.__BPB_RUNNER__ with start/stop returning full BenchmarkResult.
 */

import {
  createBenchmark,
  VERSION,
  PHASE,
  SCHEMA_VERSION,
} from '../../../packages/core/src/index.js'

/** @type {import('../../../packages/core/src/api/createBenchmark.js').PerformanceBenchmark|null} */
let instance = null

/**
 * @param {import('../../../packages/core/src/utils/options.js').BenchmarkOptions} [options]
 * @returns {import('../../../packages/core/src/api/createBenchmark.js').PerformanceBenchmark}
 */
function getBenchmark(options = {}) {
  if (!instance) instance = createBenchmark(options)
  return instance
}

/**
 * @returns {{
 *   version: string,
 *   phase: number,
 *   schemaVersion: string,
 *   start: (options?: object) => { ok: boolean, state: string, error?: string },
 *   stop: () => { ok: boolean, result?: object, error?: string },
 *   startNavigation: (label?: string) => { ok: boolean, state: string, error?: string },
 *   stopNavigation: () => { ok: boolean, segment?: object, error?: string },
 *   getState: () => string,
 *   reset: () => { ok: boolean },
 * }}
 */
export function createRunnerApi() {
  return {
    version: VERSION,
    phase: PHASE,
    schemaVersion: SCHEMA_VERSION,
    start(options = {}) {
      try {
        // Start a fresh benchmark whenever none is actively collecting, so a new
        // run's factory options are not inherited from a previous run's first
        // start() (createBenchmark freezes factory options at construction). If a
        // run is already collecting, reuse it so start() raises AlreadyStarted.
        if (!instance || instance.getState() === 'idle') {
          instance = createBenchmark(options)
        }
        instance.start(options)
        return { ok: true, state: instance.getState() }
      } catch (error) {
        return {
          ok: false,
          state: instance ? instance.getState() : 'idle',
          error: error instanceof Error ? error.message : String(error),
        }
      }
    },
    stop() {
      try {
        const result = getBenchmark().stop()
        return { ok: true, result }
      } catch (error) {
        return {
          ok: false,
          error: error instanceof Error ? error.message : String(error),
        }
      }
    },
    startNavigation(label = '') {
      try {
        getBenchmark().startNavigation(label)
        return { ok: true, state: getBenchmark().getState() }
      } catch (error) {
        return {
          ok: false,
          state: instance ? instance.getState() : 'idle',
          error: error instanceof Error ? error.message : String(error),
        }
      }
    },
    stopNavigation() {
      try {
        return { ok: true, segment: getBenchmark().stopNavigation() }
      } catch (error) {
        return {
          ok: false,
          error: error instanceof Error ? error.message : String(error),
        }
      }
    },
    getState() {
      return instance ? instance.getState() : 'idle'
    },
    reset() {
      try {
        instance?.reset()
      } catch {
        // ignore
      }
      instance = null
      return { ok: true }
    },
  }
}

export const runnerApi = createRunnerApi()

/**
 * Boot the automation runner on window.
 *
 * @returns {typeof runnerApi}
 */
export function boot() {
  if (typeof window !== 'undefined') {
    // Idempotent: keep an existing runner (and any in-progress benchmark) if the
    // IIFE is injected more than once, mirroring the extension controller.
    if (!window.__BPB_RUNNER__) {
      window.__BPB_RUNNER__ = runnerApi
    }
    return window.__BPB_RUNNER__
  }
  return runnerApi
}

boot()
