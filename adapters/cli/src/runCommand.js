/**
 * `bpb run` — headless Playwright capture → JSON file.
 */

import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { runBenchmarkForUrl } from '../../playwright/src/index.js'
import { flagBool, flagString } from './parseArgs.js'

/**
 * @param {Record<string, string|boolean>} flags
 * @returns {Promise<{ exitCode: number, outPath: string, result: object }>}
 */
export async function runCaptureCommand(flags) {
  const url = flagString(flags, 'url')
  if (!url) {
    throw new Error('run requires --url <https://...>')
  }

  const outPath = flagString(flags, 'out') || 'benchmark-result.json'
  const storageState = flagString(flags, 'storage-state')
  const waitUntil = /** @type {'load'|'domcontentloaded'|'networkidle'|'commit'} */ (
    flagString(flags, 'wait-until') || 'networkidle'
  )
  const settleMs = Number(flagString(flags, 'settle-ms') ?? '500')
  const headless = !flagBool(flags, 'headed', false)
  const bufferSize = Number(flagString(flags, 'resource-buffer-size') ?? '')

  const result = await runBenchmarkForUrl({
    url,
    storageState,
    waitUntil,
    settleMs: Number.isFinite(settleMs) ? settleMs : 500,
    headless,
    allowRedirect: flagBool(flags, 'allow-redirect', false),
    expectUrl: flagString(flags, 'expect-url'),
    ...(Number.isFinite(bufferSize) && bufferSize > 0
      ? { resourceTimingBufferSize: bufferSize }
      : {}),
  })

  await mkdir(path.dirname(path.resolve(outPath)), { recursive: true })
  await writeFile(outPath, JSON.stringify(result, null, 2), 'utf8')

  return { exitCode: 0, outPath, result }
}
