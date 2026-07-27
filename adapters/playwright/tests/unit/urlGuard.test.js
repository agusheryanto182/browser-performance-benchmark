/**
 * Regression: an expired storageState produced a healthy-looking report for the wrong page.
 *
 * Verified against the real app before the fix: `bpb run --url http://admin.localhost/users`
 * without auth landed on `/404`, reported `warnings: []` and `httpErrors.count: 0`, and the
 * only trace was `meta.url`.
 */

import { describe, expect, it } from 'vitest'

import { assertExpectedUrl, isSameTarget, normalizeTarget } from '../../src/urlGuard.js'

describe('normalizeTarget', () => {
  it('keeps origin and pathname, ignoring query, hash and trailing slash', () => {
    expect(normalizeTarget('https://app.test/users/?page=2#top')).toBe('https://app.test/users')
    expect(normalizeTarget('https://app.test/')).toBe('https://app.test')
  })

  it('returns null for values it cannot parse', () => {
    expect(normalizeTarget('/users')).toBeNull()
    expect(normalizeTarget('')).toBeNull()
    // @ts-expect-error — defensive path
    expect(normalizeTarget(undefined)).toBeNull()
  })
})

describe('isSameTarget', () => {
  it('treats query, hash and trailing slash as the same page', () => {
    expect(isSameTarget('https://app.test/users', 'https://app.test/users/')).toBe(true)
    expect(isSameTarget('https://app.test/users', 'https://app.test/users?page=2')).toBe(true)
  })

  it('detects an auth redirect', () => {
    expect(isSameTarget('http://admin.localhost/users', 'http://admin.localhost/404')).toBe(false)
    expect(
      isSameTarget('http://admin.localhost/users', 'http://admin.localhost/login?callback=%2F'),
    ).toBe(false)
  })

  it('detects an origin change', () => {
    expect(isSameTarget('http://app.test/x', 'https://app.test/x')).toBe(false)
  })

  it('does not fail a run over an unparseable URL', () => {
    expect(isSameTarget('not-a-url', 'https://app.test/x')).toBe(true)
  })
})

describe('assertExpectedUrl', () => {
  it('passes when the page landed where it was asked to', () => {
    expect(() =>
      assertExpectedUrl({ requested: 'https://app.test/users', actual: 'https://app.test/users' }),
    ).not.toThrow()
  })

  it('throws with both URLs and the likely cause', () => {
    expect(() =>
      assertExpectedUrl({
        requested: 'http://admin.localhost/users',
        actual: 'http://admin.localhost/404',
      }),
    ).toThrow(/requested http:\/\/admin\.localhost\/users but the page landed on/)

    expect(() =>
      assertExpectedUrl({
        requested: 'http://admin.localhost/users',
        actual: 'http://admin.localhost/404',
      }),
    ).toThrow(/storage-state/)
  })

  it('accepts an intended redirect via expectUrl', () => {
    expect(() =>
      assertExpectedUrl({
        requested: 'https://app.test/',
        actual: 'https://app.test/dashboard',
        expectUrl: 'https://app.test/dashboard',
      }),
    ).not.toThrow()
  })

  it('can be switched off with allowRedirect', () => {
    expect(() =>
      assertExpectedUrl({
        requested: 'https://app.test/users',
        actual: 'https://app.test/login',
        allowRedirect: true,
      }),
    ).not.toThrow()
  })
})
