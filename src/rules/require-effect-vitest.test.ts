import { describe, expect, test } from '@effect/vitest'

import { runRuleTest } from '#src/__fixtures__/run-rule-test.ts'

import { isDisallowedVitestImport, requireEffectVitest as rule } from './require-effect-vitest.ts'

describe('classification of Vitest module specifiers', () => {
  test.each(['vitest', 'vite-plus/test'])('rejects %s', (source) => {
    expect(isDisallowedVitestImport(source)).toBe(true)
  })

  test.each([
    '@effect/vitest',
    '@effect/vitest/utils',
    'vite-plus',
    'vite-plus/fmt',
    'vite-plus/lint',
    'vite-plus/test/browser',
    'vite-plus/test/config',
    'vite-plus/test/node',
    'vitest/browser',
    'vitest/config',
    'vitest/node',
  ])('allows %s', (source) => {
    expect(isDisallowedVitestImport(source)).toBe(false)
  })
})

// oxlint-disable-next-line rules/require-vitest-hooks -- RuleTester registers cases synchronously during test collection.
runRuleTest('require-effect-vitest', rule, {
  invalid: [
    {
      code: "import { describe, expect, test } from 'vitest'",
      errors: [{ message: 'Use `@effect/vitest` instead of `vitest`.' }],
      name: 'named import from vitest is reported',
    },
    {
      code: "import { describe, expect, test } from 'vite-plus/test'",
      errors: [{ message: 'Use `@effect/vitest` instead of `vite-plus/test`.' }],
      name: 'named import from vite-plus/test is reported',
    },
    {
      code: "import * as vitest from 'vitest'",
      errors: [{ message: 'Use `@effect/vitest` instead of `vitest`.' }],
      name: 'namespace import from vitest is reported',
    },
    {
      code: "import 'vitest'",
      errors: [{ message: 'Use `@effect/vitest` instead of `vitest`.' }],
      name: 'side-effect import from vitest is reported',
    },
    {
      code: "import type { Mock } from 'vitest'",
      errors: [{ message: 'Use `@effect/vitest` instead of `vitest`.' }],
      filename: 'helpers.ts',
      name: 'type-only import from vitest is reported',
    },
    {
      code: "import type { TestContext } from 'vite-plus/test'",
      errors: [{ message: 'Use `@effect/vitest` instead of `vite-plus/test`.' }],
      filename: 'helpers.ts',
      name: 'type-only import from vite-plus/test is reported',
    },
    {
      code: "export { expect } from 'vitest'",
      errors: [{ message: 'Use `@effect/vitest` instead of `vitest`.' }],
      name: 'named re-export from vitest is reported',
    },
    {
      code: "export type { Mock } from 'vite-plus/test'",
      errors: [{ message: 'Use `@effect/vitest` instead of `vite-plus/test`.' }],
      filename: 'helpers.ts',
      name: 'type re-export from vite-plus/test is reported',
    },
    {
      code: "export * from 'vitest'",
      errors: [{ message: 'Use `@effect/vitest` instead of `vitest`.' }],
      name: 'namespace re-export from vitest is reported',
    },
    {
      code: "export * as vitest from 'vite-plus/test'",
      errors: [{ message: 'Use `@effect/vitest` instead of `vite-plus/test`.' }],
      name: 'aliased export-all from vite-plus/test is reported',
    },
    {
      code: "const mod = await import('vitest')",
      errors: [{ message: 'Use `@effect/vitest` instead of `vitest`.' }],
      name: 'dynamic import of vitest is reported',
    },
    {
      code: "const mod = await import('vite-plus/test')",
      errors: [{ message: 'Use `@effect/vitest` instead of `vite-plus/test`.' }],
      name: 'dynamic import of vite-plus/test is reported',
    },
    {
      code: 'const mod = await import(`vitest`)',
      errors: [{ message: 'Use `@effect/vitest` instead of `vitest`.' }],
      name: 'static template literal dynamic import of vitest is reported',
    },
    {
      code: "import vitest = require('vitest')",
      errors: [{ message: 'Use `@effect/vitest` instead of `vitest`.' }],
      filename: 'helpers.ts',
      name: 'TypeScript import-equals of vitest is reported',
    },
    {
      code: "import vpTest = require('vite-plus/test')",
      errors: [{ message: 'Use `@effect/vitest` instead of `vite-plus/test`.' }],
      filename: 'helpers.ts',
      name: 'TypeScript import-equals of vite-plus/test is reported',
    },
  ],
  valid: [
    { code: "import { describe, expect, test } from '@effect/vitest'", name: '@effect/vitest named import is allowed' },
    {
      code: "import type { TestContext } from '@effect/vitest'",
      filename: 'helpers.ts',
      name: '@effect/vitest type import is allowed',
    },
    { code: "import { defineConfig } from 'vite-plus'", name: 'vite-plus root config import is allowed' },
    { code: "import { defineConfig } from 'vitest/config'", name: 'vitest/config import is allowed' },
    { code: "import { defineConfig } from 'vite-plus/test/config'", name: 'vite-plus/test/config import is allowed' },
    { code: "import { page } from 'vitest/browser'", name: 'vitest/browser import is allowed' },
    { code: "import { page } from 'vite-plus/test/browser'", name: 'vite-plus/test/browser import is allowed' },
    { code: "import { createVitest } from 'vitest/node'", name: 'vitest/node import is allowed' },
    { code: "import { createVitest } from 'vite-plus/test/node'", name: 'vite-plus/test/node import is allowed' },
    { code: "import { Effect } from 'effect'", name: 'unrelated package import is allowed' },
    { code: "export { expect } from '@effect/vitest'", name: '@effect/vitest re-export is allowed' },
    { code: "export * from '@effect/vitest'", name: '@effect/vitest export-all is allowed' },
    { code: "const mod = await import('@effect/vitest')", name: '@effect/vitest dynamic import is allowed' },
    { code: 'const mod = await import(pkg)', name: 'non-static identifier dynamic import is ignored' },
    {
      code: ['const mod = await import(`$', '{pkg}`)'].join(''),
      name: 'non-static template literal dynamic import is ignored',
    },
    { code: 'export const value = 1', name: 'local export without source is ignored' },
  ],
})
