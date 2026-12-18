import { runRuleTest } from '#src/__fixtures__/run-rule-test.ts'

import { preferGlobalThisStringRaw as rule } from './prefer-global-this-string-raw.ts'

runRuleTest('prefer-global-this-string-raw', rule, {
  invalid: [
    {
      code: 'String.raw`a\\nb`',
      errors: [
        {
          message:
            "Use `globalThis.String.raw` instead of bare `String.raw` to avoid name conflicts with `import { String } from 'effect'`. Never compromise: if this usage can be removed through any design change or refactoring, large or small, remove every occurrence. Suppress this rule only when application-level changes cannot resolve it, such as an external library type constraint.",
        },
      ],
    },
    { code: `String.raw({ raw: ['a', 'b'] }, 1)`, errors: 1 },
    { code: `const raw = String.raw`, errors: 1 },
    { code: `String['raw']({ raw: ['a'] })`, errors: 1 },
    { code: 'String[`raw`]`hello`', errors: 1 },
    { code: 'String.raw`a\\nb`', errors: 1, languageOptions: { env: { es2024: true } } },
  ],
  valid: [
    'globalThis.String.raw`a\\nb`',
    `globalThis.String.raw({ raw: ['a', 'b'] }, 1)`,
    `const raw = globalThis.String.raw`,
    `String.fromCharCode(65)`,
    `String(value)`,
    `const String = { raw: (v) => v }; String.raw('a')`,
    `function run(String) { return String.raw('a') }`,
    `const other = { raw: () => '' }; other.raw()`,
  ],
})
