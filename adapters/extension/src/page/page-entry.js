/**
 * MAIN-world page controller for the MV3 extension.
 * Bundled to an IIFE and injected with chrome.scripting (world: 'MAIN').
 * Wraps packages/core — no duplicated collection logic.
 */

import {
  createBenchmark,
  VERSION,
  PHASE,
  SCHEMA_VERSION,
} from '../../../../packages/core/src/index.js'
import { COMMANDS } from '../shared/commands.js'

/** @type {import('../../../../packages/core/src/api/createBenchmark.js').PerformanceBenchmark|null} */
let instance = null

/**
 * @returns {import('../../../../packages/core/src/api/createBenchmark.js').PerformanceBenchmark}
 */
function getBenchmark() {
  if (!instance) instance = createBenchmark()
  return instance
}

/**
 * Serializable status for the popup UI.
 *
 * @returns {{ state: string, hasResult: boolean, resourceCount: number, schemaVersion: string|null, version: string, phase: number }}
 */
function getStatus() {
  const bench = getBenchmark()
  const result = bench.getLastResult()
  return {
    state: bench.getState(),
    hasResult: Boolean(result),
    resourceCount: result?.resources?.length ?? 0,
    schemaVersion: result?.schemaVersion ?? null,
    version: VERSION,
    phase: PHASE,
  }
}

/**
 * Run a named command and return a JSON-serializable payload.
 *
 * @param {string} command
 * @returns {{ ok: boolean, command: string, status?: ReturnType<typeof getStatus>, error?: string, schemaVersion?: string }}
 */
export function runCommand(command) {
  try {
    switch (command) {
      case COMMANDS.PING:
        return { ok: true, command, status: getStatus() }
      case COMMANDS.GET_STATUS:
        return { ok: true, command, status: getStatus() }
      case COMMANDS.START:
        getBenchmark().start()
        return { ok: true, command, status: getStatus() }
      case COMMANDS.STOP: {
        const result = getBenchmark().stop()
        return {
          ok: true,
          command,
          status: getStatus(),
          schemaVersion: result.schemaVersion,
        }
      }
      case COMMANDS.DOWNLOAD_JSON:
        getBenchmark().downloadJSON('benchmark-result.json')
        return { ok: true, command, status: getStatus() }
      case COMMANDS.DOWNLOAD_MARKDOWN:
        getBenchmark().downloadMarkdown('benchmark-report.md')
        return { ok: true, command, status: getStatus() }
      case COMMANDS.RESET:
        try {
          getBenchmark().reset()
        } catch {
          // already idle
        }
        instance = null
        return { ok: true, command, status: getStatus() }
      default:
        return { ok: false, command, error: `Unknown command: ${command}` }
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    return { ok: false, command, error: message, status: getStatus() }
  }
}

/**
 * Public API attached to the page window.
 */
export const extensionPageApi = {
  version: VERSION,
  phase: PHASE,
  schemaVersion: SCHEMA_VERSION,
  runCommand,
  getStatus,
}

/**
 * Boot MAIN-world controller (idempotent).
 *
 * The popup re-injects this IIFE before every command (chrome.scripting), which
 * re-runs the bundle with a fresh module-level `instance`. We must NOT overwrite
 * an existing controller, or an in-progress benchmark (started by a previous
 * command) would be discarded — making stop()/download always fail.
 *
 * @returns {typeof extensionPageApi}
 */
export function boot() {
  if (typeof window !== 'undefined') {
    if (!window.__BPB_EXTENSION__) {
      window.__BPB_EXTENSION__ = extensionPageApi
    }
    return window.__BPB_EXTENSION__
  }
  return extensionPageApi
}

boot()
