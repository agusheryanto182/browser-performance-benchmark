#!/usr/bin/env node
/**
 * bpb — Browser Performance Benchmark CLI
 *
 * Usage:
 *   bpb run --url <url> --out after.json [--storage-state auth.json]
 *   bpb compare --before before.json --after after.json [--out diff.md] [--fail-on-regression]
 */

import { parseArgs } from '../src/parseArgs.js'
import { runCaptureCommand } from '../src/runCommand.js'
import { runCompareCommand } from '../src/compareCommand.js'

const HELP = `bpb — browser-performance-benchmark CLI (Phase 11)

Commands:
  run       Headless Playwright capture → JSON
  compare   Diff two BenchmarkResult JSON files

Examples:
  bpb run --url https://example.test/app --out after.json --storage-state auth.json
  bpb compare --before before.json --after after.json --out diff.md --fail-on-regression

run flags:
  --url <url>                   Page to benchmark (required)
  --out <file>                  Output JSON (default benchmark-result.json)
  --storage-state <file>        Playwright storageState with auth cookies
  --wait-until <state>          load|domcontentloaded|networkidle|commit (default networkidle)
  --settle-ms <n>               Wait between start and stop (default 500)
  --headed                      Run with a visible browser
  --resource-buffer-size <n>    Resource Timing entries to keep (default 5000)
  --expect-url <url>            Expected landing URL when a redirect is intended
  --allow-redirect              Do not fail when the page lands elsewhere

Notes:
  - \`run\` fails when the page lands on a different URL than requested — that is
    almost always an expired --storage-state, and measuring the login/404 page
    would silently corrupt a before/after comparison.
  - Run \`npm run build\` before \`bpb run\` (needs page-runner IIFE).
  - Install browsers: \`npx playwright install chromium\`
  - Auth guide: docs/guides/ci-authenticated.md
`

/**
 * @param {string[]} argv
 * @returns {Promise<number>}
 */
export async function main(argv = process.argv.slice(2)) {
  const { command, flags } = parseArgs(argv)

  // Accept the usual help conventions even as the first token, where parseArgs
  // would otherwise treat `--help`/`-h` as an (unknown) command.
  if (
    !command ||
    command === 'help' ||
    command === '--help' ||
    command === '-h' ||
    flags.help === true ||
    flags.h === true
  ) {
    console.log(HELP)
    return 0
  }

  try {
    if (command === 'run') {
      const { outPath, result } = await runCaptureCommand(flags)
      console.log(
        `Wrote ${outPath} (schema=${result.schemaVersion}, resources=${result.resources?.length ?? 0})`,
      )
      return 0
    }

    if (command === 'compare') {
      const { exitCode, summary, markdown } = await runCompareCommand(flags)
      console.log(
        `Regressions=${summary.regressionCount} improvements=${summary.improvementCount} hasRegressions=${summary.hasRegressions}`,
      )
      if (!flags.out && !flags['out-md'] && !flags['out-json']) {
        console.log(markdown)
      }
      return exitCode
    }

    console.error(`Unknown command: ${command}\n`)
    console.log(HELP)
    return 2
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    console.error(`bpb error: ${message}`)
    return 1
  }
}

const isDirect =
  process.argv[1] &&
  (process.argv[1].endsWith('bpb.mjs') || process.argv[1].endsWith(`${'cli'}/bin/bpb.mjs`))

if (isDirect) {
  main().then((code) => process.exit(code))
}
