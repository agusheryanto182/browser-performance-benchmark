/**
 * Popup helpers for injecting and commanding the MAIN-world page script.
 * Chrome APIs are injected as dependencies for testability.
 */

import { COMMANDS } from '../shared/commands.js'

/** Relative path inside the packed extension dist root. */
export const PAGE_SCRIPT_FILE = 'page/bpb-extension-page.iife.js'

/**
 * @typedef {object} ChromeTab
 * @property {number} [id]
 * @property {string} [url]
 *
 * @typedef {object} ScriptingApi
 * @property {(opts: object) => Promise<object[]>} executeScript
 *
 * @typedef {object} TabsApi
 * @property {(query: object) => Promise<ChromeTab[]>} query
 */

/**
 * True when a tab URL can receive chrome.scripting injection.
 *
 * @param {string|undefined} url
 * @returns {boolean}
 */
export function canInjectIntoUrl(url) {
  if (!url || typeof url !== 'string') return false
  // Chrome forbids extension scripting on these schemes.
  if (url.startsWith('chrome://') || url.startsWith('chrome-extension://')) return false
  if (url.startsWith('edge://') || url.startsWith('about:')) return false
  if (url.startsWith('devtools://') || url.startsWith('view-source:')) return false
  // Allow http(s) and file for local demos.
  return url.startsWith('http://') || url.startsWith('https://') || url.startsWith('file://')
}

/**
 * Ensure the page IIFE is present in MAIN world, then run a command.
 *
 * @param {object} deps
 * @param {ScriptingApi} deps.scripting
 * @param {number} deps.tabId
 * @param {string} deps.command
 * @param {{ label?: string }} [deps.payload] Extra command arguments (SPA navigation label).
 * @returns {Promise<object>}
 */
export async function runOnTab({ scripting, tabId, command, payload = {} }) {
  // Inject (re-inject is safe — page boot is idempotent).
  await scripting.executeScript({
    target: { tabId },
    files: [PAGE_SCRIPT_FILE],
    world: 'MAIN',
  })

  const results = await scripting.executeScript({
    target: { tabId },
    world: 'MAIN',
    func: (cmd, args) => {
      const api = window.__BPB_EXTENSION__
      if (!api || typeof api.runCommand !== 'function') {
        return { ok: false, command: cmd, error: 'Extension page API missing after inject.' }
      }
      return api.runCommand(cmd, args)
    },
    args: [command, payload],
  })

  const first = Array.isArray(results) ? results[0] : null
  return first?.result ?? { ok: false, command, error: 'No result from page script.' }
}

/**
 * Resolve the active tab in the current window.
 *
 * @param {TabsApi} tabs
 * @returns {Promise<ChromeTab>}
 */
export async function getActiveTab(tabs) {
  const list = await tabs.query({ active: true, currentWindow: true })
  const tab = list?.[0]
  if (!tab?.id) {
    throw new Error('No active tab available.')
  }
  return tab
}

export { COMMANDS }
