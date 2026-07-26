import { describe, expect, it } from 'vitest'

import { analyzeWindowCoverage } from '../../src/analyzers/index.js'

/**
 * @param {number} startTime
 */
function at(startTime) {
  return { name: `r-${startTime}`, initiatorType: 'other', startTime }
}

describe('analyzeWindowCoverage', () => {
  it('separates buffered page-load resources from in-window ones', () => {
    const coverage = analyzeWindowCoverage([at(100), at(200), at(5000), at(9000), at(12000)], {
      startTime: 4000,
      endTime: 10000,
    })

    expect(coverage).toEqual({ before: 2, inside: 2, after: 1 })
  })

  it('counts the window bounds as inside', () => {
    expect(analyzeWindowCoverage([at(10), at(20)], { startTime: 10, endTime: 20 })).toEqual({
      before: 0,
      inside: 2,
      after: 0,
    })
  })

  it('handles missing input defensively', () => {
    // @ts-expect-error defensive input
    expect(analyzeWindowCoverage(null, null)).toEqual({ before: 0, inside: 0, after: 0 })
    // @ts-expect-error defensive input
    expect(analyzeWindowCoverage([{ startTime: 'x' }], { startTime: 0, endTime: 5 })).toEqual({
      before: 0,
      inside: 1,
      after: 0,
    })
  })
})
