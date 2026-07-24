/**
 * Minimal CLI argv parser (no runtime deps).
 */

/**
 * @param {string[]} argv
 * @returns {{ command: string, flags: Record<string, string|boolean>, positionals: string[] }}
 */
export function parseArgs(argv) {
  const args = argv.slice()
  const command = args.shift() || ''
  /** @type {Record<string, string|boolean>} */
  const flags = {}
  /** @type {string[]} */
  const positionals = []

  for (let i = 0; i < args.length; i += 1) {
    const token = args[i]
    if (token.startsWith('--')) {
      const body = token.slice(2)
      const eq = body.indexOf('=')
      if (eq >= 0) {
        flags[body.slice(0, eq)] = body.slice(eq + 1)
        continue
      }
      const next = args[i + 1]
      if (next && !next.startsWith('--')) {
        flags[body] = next
        i += 1
      } else {
        flags[body] = true
      }
    } else {
      positionals.push(token)
    }
  }

  return { command, flags, positionals }
}

/**
 * @param {Record<string, string|boolean>} flags
 * @param {string} name
 * @returns {string|undefined}
 */
export function flagString(flags, name) {
  const value = flags[name]
  return typeof value === 'string' ? value : undefined
}

/**
 * @param {Record<string, string|boolean>} flags
 * @param {string} name
 * @param {boolean} [defaultValue=false]
 * @returns {boolean}
 */
export function flagBool(flags, name, defaultValue = false) {
  if (!(name in flags)) return defaultValue
  const value = flags[name]
  if (value === true || value === 'true' || value === '1') return true
  if (value === false || value === 'false' || value === '0') return false
  return defaultValue
}
