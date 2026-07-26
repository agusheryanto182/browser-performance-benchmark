/**
 * CLI unit tests (Node-only — no browser).
 */

import { describe, expect, it, vi } from 'vitest'
import { mkdtemp, readFile, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'

import { parseArgs, flagBool, flagString } from '../../src/parseArgs.js'
import { runCompareCommand } from '../../src/compareCommand.js'
import { main as cliMain } from '../../bin/bpb.mjs'
import { createFixtureResult } from '../../../../packages/core/tests/helpers/fixtureResult.js'

describe('parseArgs', () => {
  it('parses command flags and booleans', () => {
    const parsed = parseArgs([
      'compare',
      '--before',
      'a.json',
      '--after=b.json',
      '--fail-on-regression',
      '--title',
      'T',
    ])
    expect(parsed.command).toBe('compare')
    expect(flagString(parsed.flags, 'before')).toBe('a.json')
    expect(flagString(parsed.flags, 'after')).toBe('b.json')
    expect(flagBool(parsed.flags, 'fail-on-regression')).toBe(true)
    expect(flagString(parsed.flags, 'title')).toBe('T')
  })
})

describe('runCompareCommand', () => {
  it('writes markdown/json and exits 1 on regressions', async () => {
    const dir = await mkdtemp(path.join(os.tmpdir(), 'bpb-compare-'))
    const before = createFixtureResult()
    const after = structuredClone(before)
    after.paint.firstContentfulPaint = 400

    const beforePath = path.join(dir, 'before.json')
    const afterPath = path.join(dir, 'after.json')
    const outMd = path.join(dir, 'diff.md')
    const outJson = path.join(dir, 'diff.json')
    await writeFile(beforePath, JSON.stringify(before))
    await writeFile(afterPath, JSON.stringify(after))

    const result = await runCompareCommand({
      before: beforePath,
      after: afterPath,
      out: outMd,
      'out-json': outJson,
      'percent-threshold': '0',
      'fail-on-regression': 'true',
      'compared-at': '2026-07-24T12:00:00.000Z',
    })

    expect(result.exitCode).toBe(1)
    expect(result.summary.hasRegressions).toBe(true)
    expect(await readFile(outMd, 'utf8')).toContain('## Regressions')
    expect(JSON.parse(await readFile(outJson, 'utf8')).schemaVersion).toBe('1.0.0')
  })

  it('is opt-in: exits 0 on regressions when --fail-on-regression is absent', async () => {
    const dir = await mkdtemp(path.join(os.tmpdir(), 'bpb-optin-'))
    const before = createFixtureResult()
    const after = structuredClone(before)
    after.paint.firstContentfulPaint = 400

    const beforePath = path.join(dir, 'before.json')
    const afterPath = path.join(dir, 'after.json')
    await writeFile(beforePath, JSON.stringify(before))
    await writeFile(afterPath, JSON.stringify(after))

    const result = await runCompareCommand({
      before: beforePath,
      after: afterPath,
      'percent-threshold': '0',
    })

    expect(result.summary.hasRegressions).toBe(true)
    expect(result.exitCode).toBe(0)
  })
})

describe('cli main', () => {
  it('prints help', async () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {})
    const code = await cliMain(['help'])
    expect(code).toBe(0)
    expect(log.mock.calls.join('\n')).toMatch(/bpb/)
    log.mockRestore()
  })

  it('prints help for --help and -h as the first token', async () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {})
    const err = vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(await cliMain(['--help'])).toBe(0)
    expect(await cliMain(['-h'])).toBe(0)
    expect(err).not.toHaveBeenCalled()
    expect(log.mock.calls.join('\n')).toMatch(/bpb/)
    log.mockRestore()
    err.mockRestore()
  })

  it('returns 2 on unknown command', async () => {
    const err = vi.spyOn(console, 'error').mockImplementation(() => {})
    const log = vi.spyOn(console, 'log').mockImplementation(() => {})
    const code = await cliMain(['nope'])
    expect(code).toBe(2)
    err.mockRestore()
    log.mockRestore()
  })

  it('compare via main exits 0 without regressions', async () => {
    const dir = await mkdtemp(path.join(os.tmpdir(), 'bpb-cli-'))
    const before = createFixtureResult()
    const after = structuredClone(before)
    const beforePath = path.join(dir, 'b.json')
    const afterPath = path.join(dir, 'a.json')
    await writeFile(beforePath, JSON.stringify(before))
    await writeFile(afterPath, JSON.stringify(after))

    const log = vi.spyOn(console, 'log').mockImplementation(() => {})
    const code = await cliMain([
      'compare',
      '--before',
      beforePath,
      '--after',
      afterPath,
      '--fail-on-regression',
      'true',
      '--out',
      path.join(dir, 'out.md'),
    ])
    expect(code).toBe(0)
    log.mockRestore()
  })
})
