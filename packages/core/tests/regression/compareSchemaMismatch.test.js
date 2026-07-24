/**
 * Regression: schema major mismatch must fail closed with SchemaMismatchError.
 */

import { describe, expect, it } from 'vitest'

import { compare, SchemaMismatchError } from '../../src/index.js'
import { createFixtureResult } from '../helpers/fixtureResult.js'

describe('regression: compare schema mismatch', () => {
  it('rejects incompatible major schema versions', () => {
    const before = createFixtureResult()
    const after = structuredClone(before)
    after.schemaVersion = '2.1.0'

    try {
      compare(before, after)
      expect.unreachable('compare should throw')
    } catch (error) {
      expect(error).toBeInstanceOf(SchemaMismatchError)
      expect(/** @type {SchemaMismatchError} */ (error).code).toBe('SCHEMA_MISMATCH')
      expect(/** @type {SchemaMismatchError} */ (error).beforeSchemaVersion).toBe('1.4.0')
      expect(/** @type {SchemaMismatchError} */ (error).afterSchemaVersion).toBe('2.1.0')
    }
  })

  it('rejects unparsable schema versions', () => {
    const before = createFixtureResult()
    const after = structuredClone(before)
    after.schemaVersion = 'not-a-version'

    expect(() => compare(before, after)).toThrow(SchemaMismatchError)
  })
})
