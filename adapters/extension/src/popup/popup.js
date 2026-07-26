/**
 * Extension action popup — start/stop/download via MAIN-world injection.
 * Stores nothing (no chrome.storage; no credentials).
 */

import { canInjectIntoUrl, getActiveTab, runOnTab, COMMANDS } from './bridge.js'

const statusEl = document.getElementById('status')
const startBtn = /** @type {HTMLButtonElement} */ (document.getElementById('btn-start'))
const stopBtn = /** @type {HTMLButtonElement} */ (document.getElementById('btn-stop'))
const jsonBtn = /** @type {HTMLButtonElement} */ (document.getElementById('btn-json'))
const mdBtn = /** @type {HTMLButtonElement} */ (document.getElementById('btn-md'))
const navStartBtn = /** @type {HTMLButtonElement} */ (document.getElementById('btn-nav-start'))
const navStopBtn = /** @type {HTMLButtonElement} */ (document.getElementById('btn-nav-stop'))
const navLabelInput = /** @type {HTMLInputElement} */ (document.getElementById('nav-label'))

/**
 * @param {string} text
 * @returns {void}
 */
function setStatus(text) {
  if (statusEl) statusEl.textContent = text
}

/**
 * @param {{ state?: string, hasResult?: boolean, resourceCount?: number, schemaVersion?: string|null, navigationCount?: number, navigationOpen?: boolean }|undefined} status
 * @returns {void}
 */
function applyStatus(status) {
  const state = status?.state ?? 'unknown'
  const ready = Boolean(status?.hasResult)
  const collecting = state === 'collecting' || state === 'navigationCollecting'
  const navOpen = Boolean(status?.navigationOpen)
  if (startBtn) startBtn.disabled = state !== 'idle'
  if (stopBtn) stopBtn.disabled = state === 'idle'
  if (jsonBtn) jsonBtn.disabled = !ready
  if (mdBtn) mdBtn.disabled = !ready
  // SPA segments only exist inside an active session, and only one may be open.
  if (navStartBtn) navStartBtn.disabled = !collecting || navOpen
  if (navStopBtn) navStopBtn.disabled = !navOpen

  const bits = [`State: ${state}`]
  if (navOpen) bits.push('route open')
  if (ready) bits.push(`${status?.resourceCount ?? 0} resources`)
  if (ready && status?.navigationCount) bits.push(`${status.navigationCount} route(s)`)
  if (status?.schemaVersion) bits.push(`schema ${status.schemaVersion}`)
  setStatus(bits.join(' · '))
}

/**
 * @param {string} command
 * @returns {{ label?: string }}
 */
function payloadFor(command) {
  if (command !== COMMANDS.START_NAVIGATION) return {}
  return { label: navLabelInput?.value?.trim() || '' }
}

/**
 * @param {string} command
 * @returns {Promise<void>}
 */
async function dispatch(command) {
  try {
    const tab = await getActiveTab(chrome.tabs)
    if (!canInjectIntoUrl(tab.url)) {
      setStatus('Cannot run on this page (restricted URL).')
      return
    }

    setStatus(`Running ${command}…`)
    const result = await runOnTab({
      scripting: chrome.scripting,
      tabId: /** @type {number} */ (tab.id),
      command,
      payload: payloadFor(command),
    })

    if (!result?.ok) {
      setStatus(result?.error || `Command failed: ${command}`)
      if (result?.status) applyStatus(result.status)
      return
    }

    applyStatus(result.status)

    if (command === COMMANDS.STOP_NAVIGATION && result.label) {
      setStatus(`Route "${result.label}" captured (${Math.round(result.durationMs ?? 0)} ms).`)
      if (navLabelInput) navLabelInput.value = ''
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    setStatus(`Error: ${message}`)
  }
}

document.querySelectorAll('[data-command]').forEach((node) => {
  node.addEventListener('click', () => {
    const command = node.getAttribute('data-command')
    if (command) void dispatch(command)
  })
})

// Refresh status when the popup opens.
void dispatch(COMMANDS.GET_STATUS)
