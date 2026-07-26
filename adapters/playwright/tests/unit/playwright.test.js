/**
 * Playwright adapter unit tests (mocked page — no browser download).
 */

import { afterEach, describe, expect, it, vi } from 'vitest'
import { access, mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'

import { assertRunnerBuilt, collectBenchmarkOnPage } from '../../src/collectOnPage.js'
import { boot, createRunnerApi } from '../../src/page-runner.js'
import { PAGE_RUNNER_IIFE } from '../../src/paths.js'

describe('page runner api', () => {
  afterEach(() => {
    createRunnerApi().reset()
  })

  it('start/stop via runner API object', () => {
    const api = createRunnerApi()
    const started = api.start({
      collectNavigation: false,
      collectPaint: false,
      collectResources: false,
    })
    expect(started.ok).toBe(true)
    const stopped = api.stop()
    expect(stopped.ok).toBe(true)
    expect(stopped.result?.schemaVersion).toBeTruthy()
  })

  it('boot() does not clobber an already-injected runner', () => {
    const sentinel = { sentinel: true }
    // @ts-expect-error test setup — stand in for an earlier injection's runner
    window.__BPB_RUNNER__ = sentinel
    expect(boot()).toBe(sentinel)
    expect(window.__BPB_RUNNER__).toBe(sentinel)
    // @ts-expect-error cleanup
    delete window.__BPB_RUNNER__
  })
})

describe('collectBenchmarkOnPage', () => {
  it('throws when IIFE path is missing', async () => {
    await expect(assertRunnerBuilt('/tmp/definitely-missing-bpb-runner.js')).rejects.toThrow(
      /Page runner IIFE missing/,
    )
  })

  it('drives a mock Playwright page', async () => {
    try {
      await access(PAGE_RUNNER_IIFE)
    } catch {
      await mkdir(path.dirname(PAGE_RUNNER_IIFE), { recursive: true })
      await writeFile(PAGE_RUNNER_IIFE, '/* placeholder */\n')
    }

    const page = {
      evaluate: vi
        .fn()
        .mockResolvedValueOnce(true)
        .mockResolvedValueOnce({ ok: true, state: 'collecting' })
        .mockResolvedValueOnce({
          ok: true,
          result: { schemaVersion: '1.4.0', resources: [], meta: { warnings: [] } },
        }),
      addScriptTag: vi.fn(async () => {}),
      waitForTimeout: vi.fn(async () => {}),
    }

    const result = await collectBenchmarkOnPage(/** @type {any} */ (page), { settleMs: 0 })
    expect(result.schemaVersion).toBe('1.4.0')
    expect(page.addScriptTag).not.toHaveBeenCalled()
    expect(page.waitForTimeout).not.toHaveBeenCalled()
  })
})
