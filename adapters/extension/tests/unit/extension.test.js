/**
 * Extension unit tests — pure helpers + page command runner.
 */

import { afterEach, describe, expect, it } from 'vitest'

import { COMMANDS, isExtensionCommand } from '../../src/shared/commands.js'
import {
  canInjectIntoUrl,
  getActiveTab,
  PAGE_SCRIPT_FILE,
  runOnTab,
} from '../../src/popup/bridge.js'
import { boot, runCommand } from '../../src/page/page-entry.js'
import {
  installPerformanceMock,
  sampleResourceEntry,
} from '../../../../packages/core/tests/helpers/performanceMock.js'

describe('extension commands', () => {
  it('lists known commands', () => {
    expect(isExtensionCommand('start')).toBe(true)
    expect(isExtensionCommand('nope')).toBe(false)
    expect(COMMANDS.START).toBe('start')
  })
})

describe('canInjectIntoUrl', () => {
  it('allows http(s) and file', () => {
    expect(canInjectIntoUrl('https://example.test/app')).toBe(true)
    expect(canInjectIntoUrl('http://localhost:4173/')).toBe(true)
    expect(canInjectIntoUrl('file:///tmp/demo.html')).toBe(true)
  })

  it('blocks restricted schemes', () => {
    expect(canInjectIntoUrl('chrome://extensions')).toBe(false)
    expect(canInjectIntoUrl('chrome-extension://abc/popup.html')).toBe(false)
    expect(canInjectIntoUrl('about:blank')).toBe(false)
    expect(canInjectIntoUrl(undefined)).toBe(false)
  })
})

describe('bridge helpers', () => {
  it('getActiveTab returns first tab', async () => {
    const tab = await getActiveTab({
      query: async () => [{ id: 7, url: 'https://example.test' }],
    })
    expect(tab.id).toBe(7)
  })

  it('getActiveTab throws when missing', async () => {
    await expect(getActiveTab({ query: async () => [] })).rejects.toThrow(/No active tab/)
  })

  it('runOnTab injects then executes', async () => {
    /** @type {object[]} */
    const calls = []
    const scripting = {
      executeScript: async (opts) => {
        calls.push(opts)
        if (opts.files) return [{ result: null }]
        return [{ result: { ok: true, command: opts.args[0], status: { state: 'idle' } } }]
      },
    }

    const result = await runOnTab({ scripting, tabId: 3, command: COMMANDS.PING })
    expect(result.ok).toBe(true)
    expect(calls[0].files).toEqual([PAGE_SCRIPT_FILE])
    expect(calls[0].world).toBe('MAIN')
    expect(calls[1].world).toBe('MAIN')
  })
})

describe('page runCommand', () => {
  /** @type {ReturnType<typeof installPerformanceMock>|null} */
  let mock = null

  afterEach(() => {
    runCommand(COMMANDS.RESET)
    mock?.restore()
    mock = null
    // @ts-expect-error cleanup
    delete window.__BPB_EXTENSION__
  })

  it('boots window API and handles lifecycle', () => {
    mock = installPerformanceMock({ resource: [sampleResourceEntry()] })
    const api = boot()
    expect(window.__BPB_EXTENSION__).toBe(api)
    expect(api.schemaVersion).toBeTruthy()

    expect(runCommand(COMMANDS.START).ok).toBe(true)
    expect(runCommand(COMMANDS.START).ok).toBe(false) // already started
    const stopped = runCommand(COMMANDS.STOP)
    expect(stopped.ok).toBe(true)
    expect(stopped.status?.hasResult).toBe(true)
    expect(runCommand('unknown').ok).toBe(false)
  })

  it('boot() does not clobber an already-injected controller', () => {
    // The popup re-injects this IIFE before every command; a fresh injection must
    // NOT replace an existing controller, or the benchmark started by a previous
    // command (held in the earlier injection's closure) is discarded and stop()
    // fails with "not started". Simulate that prior controller with a sentinel.
    const sentinel = { sentinel: true }
    // @ts-expect-error test setup — stand in for an earlier injection's controller
    window.__BPB_EXTENSION__ = sentinel
    const returned = boot()
    expect(returned).toBe(sentinel)
    expect(window.__BPB_EXTENSION__).toBe(sentinel)
  })
})
