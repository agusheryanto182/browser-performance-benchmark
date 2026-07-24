/**
 * Download arbitrary text as a file using Blob + object URL.
 * Browser-only helper — not used by Node/CI report generation paths.
 */

import { UnsupportedEnvironmentError } from '../errors/index.js'

/**
 * @param {string} filename
 * @param {string} text
 * @param {string} [mimeType] MIME type (default: text/plain;charset=utf-8)
 * @returns {void}
 */
export function downloadTextFile(filename, text, mimeType = 'text/plain;charset=utf-8') {
  if (typeof document === 'undefined' || typeof URL === 'undefined') {
    throw new UnsupportedEnvironmentError(
      'File download requires a browser document and URL.createObjectURL.',
    )
  }

  if (typeof Blob === 'undefined') {
    throw new UnsupportedEnvironmentError('File download requires the Blob API.')
  }

  const blob = new Blob([text], { type: mimeType })
  const url = URL.createObjectURL(blob)

  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  anchor.rel = 'noopener'
  anchor.style.display = 'none'

  document.body.appendChild(anchor)
  anchor.click()
  document.body.removeChild(anchor)

  // Revoke after a tick so the download can start.
  setTimeout(() => {
    URL.revokeObjectURL(url)
  }, 0)
}
