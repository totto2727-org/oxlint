import { describe, expect, test } from '@effect/vitest'

import { runRuleTest } from '#src/__fixtures__/run-rule-test.ts'

import { isFetchIdentifier, isFetchOnGlobal, noFetch as rule } from './no-fetch.ts'

describe('recognition of fetch identifiers', () => {
  test('fetch identifier returns true', () => {
    expect(isFetchIdentifier({ name: 'fetch', type: 'Identifier' })).toBe(true)
  })

  test('non-fetch identifier returns false', () => {
    expect(isFetchIdentifier({ name: 'axios', type: 'Identifier' })).toBe(false)
  })

  test('non-Identifier returns false', () => {
    expect(isFetchIdentifier({ type: 'Literal', value: 'fetch' })).toBe(false)
  })
})

describe('recognition of fetch on global objects', () => {
  test.each(['globalThis', 'window', 'self'])('%s.fetch returns true', (global) => {
    expect(
      isFetchOnGlobal({
        computed: false,
        object: { name: global, type: 'Identifier' },
        property: { name: 'fetch', type: 'Identifier' },
        type: 'MemberExpression',
      }),
    ).toBe(true)
  })

  test('document.fetch returns false (not a recognized global)', () => {
    expect(
      isFetchOnGlobal({
        computed: false,
        object: { name: 'document', type: 'Identifier' },
        property: { name: 'fetch', type: 'Identifier' },
        type: 'MemberExpression',
      }),
    ).toBe(false)
  })

  test('globalThis.axios returns false (not fetch)', () => {
    expect(
      isFetchOnGlobal({
        computed: false,
        object: { name: 'globalThis', type: 'Identifier' },
        property: { name: 'axios', type: 'Identifier' },
        type: 'MemberExpression',
      }),
    ).toBe(false)
  })

  test('computed member expression returns false', () => {
    expect(
      isFetchOnGlobal({
        computed: true,
        object: { name: 'globalThis', type: 'Identifier' },
        property: { name: 'fetch', type: 'Identifier' },
        type: 'MemberExpression',
      }),
    ).toBe(false)
  })
})

// oxlint-disable-next-line rules/require-vitest-hooks -- RuleTester registers cases synchronously during test collection.
runRuleTest('no-fetch', rule, {
  invalid: [
    { code: "fetch('https://example.com')", errors: 1, name: 'bare fetch call is reported' },
    { code: "globalThis.fetch('https://example.com')", errors: 1, name: 'globalThis.fetch is reported' },
    { code: "window.fetch('https://example.com')", errors: 1, name: 'window.fetch is reported' },
    { code: "self.fetch('https://example.com')", errors: 1, name: 'self.fetch is reported' },
    { code: "global.fetch('https://example.com')", errors: 1, name: 'global.fetch is reported' },
    {
      code: 'type FetchFn = typeof globalThis.fetch',
      errors: [{ message: /FetchHttpClient\.Fetch.*HttpClient/u }],
      filename: 'app.ts',
      name: 'typeof globalThis.fetch is reported',
    },
    { code: 'type FetchFn = typeof fetch', errors: 1, filename: 'app.ts', name: 'typeof fetch is reported' },
    {
      code: 'type FetchFn = typeof window.fetch',
      errors: 1,
      filename: 'app.ts',
      name: 'typeof window.fetch is reported',
    },
    { code: 'type FetchFn = typeof self.fetch', errors: 1, filename: 'app.ts', name: 'typeof self.fetch is reported' },
    {
      code: 'type FetchFn = typeof global.fetch',
      errors: 1,
      filename: 'app.ts',
      name: 'typeof global.fetch is reported',
    },
  ],
  valid: [
    { code: "myClient.fetch('https://example.com')", name: 'non-global .fetch call is allowed' },
    { code: 'const f = fetch; f()', name: 'reference to fetch without call site is not reported' },
    { code: "httpClient.get('https://example.com')", name: 'arbitrary client call is allowed' },
    {
      code: 'const fetch = (url: string) => url; type LocalFetch = typeof fetch',
      filename: 'app.ts',
      name: 'typeof locally shadowed fetch is allowed',
    },
    {
      code: 'function run(globalThis: { fetch: () => void }) { type LocalFetch = typeof globalThis.fetch; return globalThis }',
      filename: 'app.ts',
      name: 'typeof locally shadowed globalThis.fetch is allowed',
    },
    {
      code: 'const client = { fetch: () => {} }; type ClientFetch = typeof client.fetch',
      filename: 'app.ts',
      name: 'typeof non-global client.fetch is allowed',
    },
  ],
})
