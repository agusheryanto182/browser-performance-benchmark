import { describe, expect, it } from 'vitest'

import {
  attributeResourcesInWindow,
  buildNavigationSegment,
  rebuildNavigationSegments,
} from '../../src/navigation/index.js'

describe('attributeResourcesInWindow', () => {
  it('keeps resources whose startTime is inside the window', () => {
    const resources = [
      { name: '/a', initiatorType: 'fetch', startTime: 10, duration: 1 },
      { name: '/b', initiatorType: 'fetch', startTime: 50, duration: 1 },
      { name: '/c', initiatorType: 'fetch', startTime: 100, duration: 1 },
    ]

    const attributed = attributeResourcesInWindow(/** @type {any} */ (resources), 20, 80)
    expect(attributed.map((r) => r.name)).toEqual(['/b'])
  })

  it('handles empty input', () => {
    expect(attributeResourcesInWindow(/** @type {any} */ (null), 0, 10)).toEqual([])
  })

  it('treats missing startTime as outside the window', () => {
    const attributed = attributeResourcesInWindow(
      /** @type {any} */ ([{ name: '/x', initiatorType: 'fetch' }]),
      0,
      10,
    )
    expect(attributed).toEqual([])
  })
})

describe('buildNavigationSegment', () => {
  it('builds labeled segment with nested bundle/network analysis', () => {
    const segment = buildNavigationSegment({
      label: '  route/home  ',
      startTime: 0,
      endTime: 100,
      resources: [
        {
          name: 'https://example.test/chunk.js',
          initiatorType: 'script',
          startTime: 10,
          duration: 5,
          transferSize: 1000,
          encodedBodySize: 900,
          decodedBodySize: 2000,
          fetchStart: 10,
          responseEnd: 15,
        },
        {
          name: 'https://example.test/api/user',
          initiatorType: 'fetch',
          startTime: 20,
          duration: 40,
          transferSize: 200,
          encodedBodySize: 180,
          decodedBodySize: 400,
          fetchStart: 20,
          responseEnd: 60,
        },
        {
          name: 'https://example.test/late.js',
          initiatorType: 'script',
          startTime: 150,
          duration: 1,
          transferSize: 1,
          encodedBodySize: 1,
          decodedBodySize: 1,
          fetchStart: 150,
          responseEnd: 151,
        },
      ],
    })

    expect(segment.label).toBe('route/home')
    expect(segment.durationMs).toBe(100)
    expect(segment.resources).toHaveLength(2)
    expect(segment.bundles.js.count).toBe(1)
    expect(segment.network.fetchCount).toBe(1)
    expect(segment.network.slowest?.name).toContain('/api/user')
  })

  it('defaults label when empty', () => {
    const segment = buildNavigationSegment({
      startTime: 0,
      endTime: 1,
      resources: [],
    })
    expect(segment.label).toBe('navigation')
  })

  describe('rebuildNavigationSegments', () => {
    it('tolerates non-array inputs', () => {
      // @ts-expect-error — defensive path
      expect(rebuildNavigationSegments(null, null)).toEqual([])
      // @ts-expect-error — defensive path
      expect(rebuildNavigationSegments([], undefined)).toEqual([])
    })

    it('picks up a resource that reached the timeline after the segment closed', () => {
      const original = buildNavigationSegment({
        label: 'route/home',
        startTime: 100,
        endTime: 200,
        resources: [],
        warnings: ['kept'],
      })
      expect(original.resources).toHaveLength(0)

      const [rebuilt] = rebuildNavigationSegments(original ? [original] : [], [
        {
          name: 'https://example.test/api/v1/late',
          initiatorType: 'fetch',
          startTime: 150,
          duration: 400,
          transferSize: 10,
          encodedBodySize: 10,
          decodedBodySize: 10,
          fetchStart: 150,
          responseEnd: 550,
        },
      ])

      expect(rebuilt.resources).toHaveLength(1)
      expect(rebuilt.network.slowest?.duration).toBe(400)
      expect(rebuilt.label).toBe('route/home')
      expect(rebuilt.durationMs).toBe(100)
      expect(rebuilt.warnings).toEqual(['kept'])
    })
  })
})
