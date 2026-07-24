/**
 * Diff resource lists by stable URL (`name`).
 * Ordering is ignored — matches are by exact name string.
 */

import { toNumberOrNull } from './metricDiff.js'

/**
 * @typedef {object} ResourceChange
 * @property {string} name
 * @property {number|null} beforeDuration
 * @property {number|null} afterDuration
 * @property {number|null} durationDelta
 * @property {number|null} beforeTransferSize
 * @property {number|null} afterTransferSize
 * @property {number|null} transferSizeDelta
 */

/**
 * @param {import('../schema/types.js').BenchmarkResult} before
 * @param {import('../schema/types.js').BenchmarkResult} after
 * @returns {{ added: string[], removed: string[], changed: ResourceChange[] }}
 */
export function diffResources(before, after) {
  const beforeList = Array.isArray(before.resources) ? before.resources : []
  const afterList = Array.isArray(after.resources) ? after.resources : []

  /** @type {Map<string, import('../schema/types.js').ResourceEntryNormalized>} */
  const beforeMap = new Map()
  for (const entry of beforeList) {
    if (entry && typeof entry.name === 'string') {
      // First occurrence wins for duplicate names (stable, deterministic).
      if (!beforeMap.has(entry.name)) beforeMap.set(entry.name, entry)
    }
  }

  /** @type {Map<string, import('../schema/types.js').ResourceEntryNormalized>} */
  const afterMap = new Map()
  for (const entry of afterList) {
    if (entry && typeof entry.name === 'string') {
      if (!afterMap.has(entry.name)) afterMap.set(entry.name, entry)
    }
  }

  /** @type {string[]} */
  const added = []
  /** @type {string[]} */
  const removed = []
  /** @type {ResourceChange[]} */
  const changed = []

  for (const name of afterMap.keys()) {
    if (!beforeMap.has(name)) added.push(name)
  }

  for (const name of beforeMap.keys()) {
    if (!afterMap.has(name)) removed.push(name)
  }

  for (const [name, beforeEntry] of beforeMap) {
    const afterEntry = afterMap.get(name)
    if (!afterEntry) continue

    const beforeDuration = toNumberOrNull(beforeEntry.duration)
    const afterDuration = toNumberOrNull(afterEntry.duration)
    const beforeTransferSize = toNumberOrNull(beforeEntry.transferSize)
    const afterTransferSize = toNumberOrNull(afterEntry.transferSize)

    const durationDelta =
      beforeDuration !== null && afterDuration !== null ? afterDuration - beforeDuration : null
    const transferSizeDelta =
      beforeTransferSize !== null && afterTransferSize !== null
        ? afterTransferSize - beforeTransferSize
        : null

    if (
      (durationDelta !== null && durationDelta !== 0) ||
      (transferSizeDelta !== null && transferSizeDelta !== 0)
    ) {
      changed.push({
        name,
        beforeDuration,
        afterDuration,
        durationDelta,
        beforeTransferSize,
        afterTransferSize,
        transferSizeDelta,
      })
    }
  }

  // Stable sort for deterministic reports / golden files.
  added.sort()
  removed.sort()
  changed.sort((a, b) => a.name.localeCompare(b.name))

  return { added, removed, changed }
}
