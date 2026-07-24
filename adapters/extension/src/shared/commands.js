/**
 * Stable command names shared by popup ↔ page bridge.
 * Keep this module free of Chrome APIs so unit tests stay Node-friendly.
 */

/** @typedef {'ping'|'getStatus'|'start'|'stop'|'downloadJSON'|'downloadMarkdown'|'reset'} ExtensionCommand */

/** @type {Record<string, ExtensionCommand>} */
export const COMMANDS = {
  PING: 'ping',
  GET_STATUS: 'getStatus',
  START: 'start',
  STOP: 'stop',
  DOWNLOAD_JSON: 'downloadJSON',
  DOWNLOAD_MARKDOWN: 'downloadMarkdown',
  RESET: 'reset',
}

/**
 * @param {unknown} value
 * @returns {value is ExtensionCommand}
 */
export function isExtensionCommand(value) {
  return (
    typeof value === 'string' &&
    Object.values(COMMANDS).includes(/** @type {ExtensionCommand} */ (value))
  )
}
