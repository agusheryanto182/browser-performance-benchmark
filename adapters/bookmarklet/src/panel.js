/**
 * Minimal floating control panel for the bookmarklet.
 * Uses plain DOM — no framework, no external CSS.
 */

import { getBookmarkletBenchmark } from './singleton.js'

const PANEL_ID = 'bpb-bookmarklet-panel'
const STYLE_ID = 'bpb-bookmarklet-style'

/**
 * Inject once-only panel styles.
 *
 * @returns {void}
 */
function ensureStyles() {
  if (document.getElementById(STYLE_ID)) return

  const style = document.createElement('style')
  style.id = STYLE_ID
  // Compact, readable controls — not a marketing chrome.
  style.textContent = `
#${PANEL_ID} {
  position: fixed; z-index: 2147483646; right: 12px; bottom: 12px;
  width: min(320px, calc(100vw - 24px));
  font: 13px/1.35 ui-sans-serif, system-ui, sans-serif;
  color: #1b1b1b; background: #f4f1ea; border: 1px solid #c8c2b4;
  box-shadow: 0 8px 24px rgba(0,0,0,.18); border-radius: 8px; padding: 10px 12px;
}
#${PANEL_ID} header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; }
#${PANEL_ID} h1 { font-size: 13px; margin: 0; font-weight: 700; }
#${PANEL_ID} .bpb-status { margin: 0 0 8px; color: #444; font-size: 12px; }
#${PANEL_ID} .bpb-row { display: flex; flex-wrap: wrap; gap: 6px; }
#${PANEL_ID} button {
  appearance: none; border: 1px solid #8a8374; background: #fff; color: #1b1b1b;
  border-radius: 4px; padding: 5px 8px; cursor: pointer; font: inherit;
}
#${PANEL_ID} button:hover { background: #ebe6dc; }
#${PANEL_ID} button:disabled { opacity: .45; cursor: not-allowed; }
#${PANEL_ID} .bpb-close { border: none; background: transparent; font-size: 16px; line-height: 1; padding: 0 4px; }
`
  document.head.appendChild(style)
}

/**
 * @param {HTMLElement} root
 * @param {string} text
 * @returns {void}
 */
function setStatus(root, text) {
  const el = root.querySelector('.bpb-status')
  if (el) el.textContent = text
}

/**
 * Refresh button enabled state from benchmark lifecycle.
 *
 * @param {HTMLElement} root
 * @returns {void}
 */
function refresh(root) {
  const bench = getBookmarkletBenchmark()
  const state = bench.getState()
  const hasResult = Boolean(bench.getLastResult())

  /** @type {HTMLButtonElement|null} */
  const startBtn = root.querySelector('[data-action="start"]')
  /** @type {HTMLButtonElement|null} */
  const stopBtn = root.querySelector('[data-action="stop"]')
  /** @type {HTMLButtonElement|null} */
  const jsonBtn = root.querySelector('[data-action="json"]')
  /** @type {HTMLButtonElement|null} */
  const mdBtn = root.querySelector('[data-action="markdown"]')

  if (startBtn) startBtn.disabled = state !== 'idle'
  if (stopBtn) stopBtn.disabled = state === 'idle'
  if (jsonBtn) jsonBtn.disabled = !hasResult
  if (mdBtn) mdBtn.disabled = !hasResult

  setStatus(root, `State: ${state}${hasResult ? ' · result ready' : ''}`)
}

/**
 * Mount the floating panel (idempotent).
 *
 * @returns {HTMLElement}
 */
export function mountPanel() {
  ensureStyles()

  let root = document.getElementById(PANEL_ID)
  if (root) {
    refresh(root)
    return root
  }

  root = document.createElement('aside')
  root.id = PANEL_ID
  root.setAttribute('role', 'dialog')
  root.setAttribute('aria-label', 'Browser performance benchmark')
  root.innerHTML = `
    <header>
      <h1>Perf Benchmark</h1>
      <button type="button" class="bpb-close" data-action="close" aria-label="Close">×</button>
    </header>
    <p class="bpb-status">State: idle</p>
    <div class="bpb-row">
      <button type="button" data-action="start">Start</button>
      <button type="button" data-action="stop">Stop</button>
      <button type="button" data-action="json">JSON</button>
      <button type="button" data-action="markdown">Markdown</button>
    </div>
  `

  root.addEventListener('click', (event) => {
    const target = /** @type {HTMLElement} */ (event.target)
    const action = target.getAttribute('data-action')
    if (!action) return

    const bench = getBookmarkletBenchmark()
    try {
      if (action === 'close') {
        unmountPanel()
        return
      }
      if (action === 'start') {
        bench.start()
        setStatus(root, 'Collecting… interact with the page, then Stop.')
      } else if (action === 'stop') {
        const result = bench.stop()
        setStatus(
          root,
          `Stopped · ${result.resources.length} resources · schema ${result.schemaVersion}`,
        )
      } else if (action === 'json') {
        bench.downloadJSON('benchmark-result.json')
      } else if (action === 'markdown') {
        bench.downloadMarkdown('benchmark-report.md')
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      setStatus(root, `Error: ${message}`)
    }
    refresh(root)
  })

  document.documentElement.appendChild(root)
  refresh(root)
  return root
}

/**
 * Remove the panel from the DOM (keeps singleton for re-open).
 *
 * @returns {void}
 */
export function unmountPanel() {
  document.getElementById(PANEL_ID)?.remove()
}

/**
 * Toggle panel visibility.
 *
 * @returns {boolean} true when mounted after toggle
 */
export function togglePanel() {
  if (document.getElementById(PANEL_ID)) {
    unmountPanel()
    return false
  }
  mountPanel()
  return true
}

export { PANEL_ID, STYLE_ID }
