import { UnsupportedEnvironmentError } from '../errors/index.js'

/**
 * Download a JSON string as a file using Blob + object URL.
 * Browser-only helper — not used by Node/CI paths.
 *
 * @param {string} filename
 * @param {string} jsonText
 * @returns {void}
 */
export function downloadJsonFile(filename, jsonText) {
  if (typeof document === 'undefined' || typeof URL === 'undefined') {
    throw new UnsupportedEnvironmentError(
      'downloadJSON requires a browser document and URL.createObjectURL.',
    )
  }

  if (typeof Blob === 'undefined') {
    throw new UnsupportedEnvironmentError('downloadJSON requires the Blob API.')
  }

  const blob = new Blob([jsonText], { type: 'application/json' })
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
