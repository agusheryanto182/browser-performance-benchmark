/**
 * Create a tiny root build orchestrator for Phase 9–10 artifacts.
 */

import { spawnSync } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

/**
 * @param {string} script
 * @returns {void}
 */
function run(script) {
  const result = spawnSync(process.execPath, [path.join(root, script)], {
    stdio: 'inherit',
    cwd: root,
  })
  if (result.status !== 0) {
    process.exit(result.status ?? 1)
  }
}

run('scripts/build-bookmarklet.mjs')
run('scripts/build-extension.mjs')
run('scripts/build-page-runner.mjs')
console.log('build complete: bookmarklet + extension + page-runner')
