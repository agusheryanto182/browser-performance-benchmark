import { describe, expect, it } from 'vitest'

import { PACKAGE_NAME, PHASE, PHASE_STATUS, VERSION } from '../../src/index.js'
import { normalizeLabel } from '../../src/utils/index.js'

describe('core public exports (Phase 1 scaffolding)', () => {
  it('exposes package metadata', () => {
    expect(VERSION).toBe('0.1.0')
    expect(PACKAGE_NAME).toBe('browser-performance-benchmark')
    expect(PHASE).toBe(1)
    expect(PHASE_STATUS).toMatch(/Phase 1/i)
  })

  it('does not export benchmark APIs yet', async () => {
    const mod = await import('../../src/index.js')

    // Phase 1 guardrail: collection APIs must not ship early.
    expect(mod.createBenchmark).toBeUndefined()
    expect(mod.start).toBeUndefined()
    expect(mod.stop).toBeUndefined()
  })
})

describe('normalizeLabel', () => {
  it('returns empty string for nullish values', () => {
    expect(normalizeLabel(null)).toBe('')
    expect(normalizeLabel(undefined)).toBe('')
  })

  it('trims and collapses whitespace', () => {
    expect(normalizeLabel('  hello   world  ')).toBe('hello world')
  })

  it('stringifies non-string values', () => {
    expect(normalizeLabel(42)).toBe('42')
  })
})
