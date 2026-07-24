/**
 * Bookmarklet panel unit tests (happy-dom).
 */

import { afterEach, describe, expect, it } from 'vitest'

import { boot, bookmarkletApi } from '../../src/index.js'
import { PANEL_ID, mountPanel, togglePanel, unmountPanel } from '../../src/panel.js'
import { getBookmarkletBenchmark, resetBookmarkletBenchmark } from '../../src/singleton.js'
import {
  installPerformanceMock,
  sampleResourceEntry,
} from '../../../../packages/core/tests/helpers/performanceMock.js'

describe('bookmarklet adapter', () => {
  /** @type {ReturnType<typeof installPerformanceMock>|null} */
  let mock = null

  afterEach(() => {
    unmountPanel()
    resetBookmarkletBenchmark()
    document.getElementById('bpb-bookmarklet-style')?.remove()
    mock?.restore()
    mock = null
    // @ts-expect-error test cleanup
    delete window.__BPB_BOOKMARKLET__
  })

  it('boots and exposes a window global', () => {
    const api = boot()
    expect(window.__BPB_BOOKMARKLET__).toBe(api)
    expect(document.getElementById(PANEL_ID)).toBeTruthy()
    expect(api.version).toBeTruthy()
  })

  it('toggles the panel', () => {
    mountPanel()
    expect(togglePanel()).toBe(false)
    expect(document.getElementById(PANEL_ID)).toBeNull()
    expect(togglePanel()).toBe(true)
    expect(document.getElementById(PANEL_ID)).toBeTruthy()
  })

  it('start/stop via panel updates status', () => {
    mock = installPerformanceMock({
      resource: [sampleResourceEntry()],
    })

    const root = mountPanel()
    /** @type {HTMLButtonElement} */
    const startBtn = root.querySelector('[data-action="start"]')
    /** @type {HTMLButtonElement} */
    const stopBtn = root.querySelector('[data-action="stop"]')

    startBtn.click()
    expect(getBookmarkletBenchmark().getState()).toBe('collecting')

    stopBtn.click()
    expect(getBookmarkletBenchmark().getState()).toBe('idle')
    expect(getBookmarkletBenchmark().getLastResult()).toBeTruthy()
    expect(root.querySelector('.bpb-status')?.textContent).toMatch(/result ready/i)
  })

  it('reset clears singleton', () => {
    const first = getBookmarkletBenchmark()
    bookmarkletApi.reset()
    const second = getBookmarkletBenchmark()
    expect(second).not.toBe(first)
  })
})
