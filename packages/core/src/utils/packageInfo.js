/**
 * Package metadata for the core library.
 * Phase 1 ships metadata only. Benchmark APIs arrive in Phase 2+.
 */

/** Current library SemVer. Keep in sync with packages/core/package.json. */
export const VERSION = '0.1.0'

/**
 * Human-readable project name.
 * Used in docs and future report headers.
 */
export const PACKAGE_NAME = 'browser-performance-benchmark'

/**
 * Implementation phase marker.
 * Helps tests and docs assert scaffolding state.
 */
export const PHASE = 1

/**
 * Short description of what this phase includes.
 */
export const PHASE_STATUS =
  'Phase 1 complete: project scaffolding only. No benchmark collection logic yet.'
