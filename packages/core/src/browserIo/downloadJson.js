/**
 * Download a JSON string as a file using Blob + object URL.
 * Browser-only helper — not used by Node/CI paths.
 */

import { downloadTextFile } from './downloadText.js'

/**
 * @param {string} filename
 * @param {string} jsonText
 * @returns {void}
 */
export function downloadJsonFile(filename, jsonText) {
  downloadTextFile(filename, jsonText, 'application/json')
}
