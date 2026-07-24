/**
 * Bookmarklet entry — bundles to a browser IIFE.
 * Mounts a floating panel and exposes a small global API.
 */

import { VERSION, PHASE, SCHEMA_VERSION } from '../../../packages/core/src/index.js'
import { getBookmarkletBenchmark, resetBookmarkletBenchmark } from './singleton.js'
import { mountPanel, togglePanel, unmountPanel } from './panel.js'

/**
 * Public bookmarklet controller attached to window.
 */
export const bookmarkletApi = {
  version: VERSION,
  phase: PHASE,
  schemaVersion: SCHEMA_VERSION,
  /** @returns {ReturnType<typeof getBookmarkletBenchmark>} */
  getBenchmark: () => getBookmarkletBenchmark(),
  mount: () => mountPanel(),
  unmount: () => unmountPanel(),
  toggle: () => togglePanel(),
  reset: () => {
    unmountPanel()
    resetBookmarkletBenchmark()
  },
}

/**
 * Boot the bookmarklet UI when running in a document.
 *
 * @returns {typeof bookmarkletApi}
 */
export function boot() {
  if (typeof window !== 'undefined') {
    // Stable global for re-clicks and console access.
    window.__BPB_BOOKMARKLET__ = bookmarkletApi
  }

  if (typeof document !== 'undefined' && document.documentElement) {
    mountPanel()
  }

  return bookmarkletApi
}

// Auto-boot when the IIFE loads in a page.
boot()
