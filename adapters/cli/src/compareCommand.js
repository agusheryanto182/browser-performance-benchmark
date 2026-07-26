/**
 * `bpb compare` — Node-safe compare of two BenchmarkResult JSON files.
 */

import { readFile, writeFile, mkdir } from 'node:fs/promises'
import path from 'node:path'
import { compare, formatComparisonMarkdown } from '../../../packages/core/src/index.js'
import { flagBool, flagString } from './parseArgs.js'

/**
 * @param {Record<string, string|boolean>} flags
 * @returns {Promise<{ exitCode: number, summary: object, markdown: string }>}
 */
export async function runCompareCommand(flags) {
  const beforePath = flagString(flags, 'before')
  const afterPath = flagString(flags, 'after')
  if (!beforePath || !afterPath) {
    throw new Error('compare requires --before <file> and --after <file>')
  }

  const before = JSON.parse(await readFile(beforePath, 'utf8'))
  const after = JSON.parse(await readFile(afterPath, 'utf8'))

  const absoluteThreshold = Number(flagString(flags, 'absolute-threshold') ?? '0')
  const percentThreshold = Number(flagString(flags, 'percent-threshold') ?? '5')
  const comparedAt = flagString(flags, 'compared-at')

  const diff = compare(before, after, {
    absoluteThreshold: Number.isFinite(absoluteThreshold) ? absoluteThreshold : 0,
    percentThreshold: Number.isFinite(percentThreshold) ? percentThreshold : 5,
    comparedAt,
  })

  const title = flagString(flags, 'title') || 'CI performance comparison'
  const markdown = formatComparisonMarkdown(diff, { title })

  const outJson = flagString(flags, 'out-json')
  const outMd = flagString(flags, 'out') || flagString(flags, 'out-md')

  if (outJson) {
    await mkdir(path.dirname(path.resolve(outJson)), { recursive: true })
    await writeFile(outJson, JSON.stringify(diff, null, 2), 'utf8')
  }
  if (outMd) {
    await mkdir(path.dirname(path.resolve(outMd)), { recursive: true })
    await writeFile(outMd, markdown, 'utf8')
  }

  // Opt-in: without the flag, `compare` just emits the report and exits 0. This
  // matches the CLI help/README; CI callers (and the GitHub Action) pass it
  // explicitly when they want a non-zero exit on regressions.
  const failOnRegression = flagBool(flags, 'fail-on-regression', false)
  const exitCode = failOnRegression && diff.summary.hasRegressions ? 1 : 0

  return { exitCode, summary: diff.summary, markdown, diff }
}
