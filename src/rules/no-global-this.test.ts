import { runRuleTest } from '#src/__fixtures__/run-rule-test.ts'

import { noGlobalThis as rule } from './no-global-this.ts'

runRuleTest('no-global-this', rule, {
  invalid: [
    {
      code: `globalThis.setTimeout(fn, 10)`,
      errors: [
        {
          message:
            'Effect provides `Context.Service` / `Layer` dependency injection and Effect platform/runtime modules (instead of global state or ambient host globals); always use it instead of `globalThis` and Node `global` references. Never compromise: if this usage can be removed through any design change or refactoring, large or small, remove every occurrence. Suppress this rule only when application-level changes cannot resolve it, such as an external library type constraint.',
        },
      ],
    },
    { code: `const root = globalThis`, errors: 1 },
    { code: `const { crypto } = globalThis`, errors: 1 },
    { code: `({ fetch: fn } = globalThis)`, errors: 1 },
    { code: `globalThis['myCache'] = new Map()`, errors: 1 },
    { code: `globalThis?.navigator`, errors: 1 },
    { code: `global.fetch('https://example.com')`, errors: 1 },
    { code: `global.JSON.parse(raw)`, errors: 1 },
    { code: `const root = global`, errors: 1 },
    { code: `const { setTimeout: delay } = global`, errors: 1 },
    { code: `window.globalThis`, errors: 1 },
    { code: `self['globalThis']`, errors: 1 },
    { code: `window.global`, errors: 1 },
    { code: `self['global']`, errors: 1 },
    { code: 'global[`globalThis`]', errors: 1 },
    { code: `const { globalThis: root } = window`, errors: 1 },
    { code: `({ globalThis: root } = self)`, errors: 1 },
    { code: `const { global: root } = window`, errors: 1 },
    { code: `({ global: root } = self)`, errors: 1 },
    { code: `type Root = typeof globalThis`, errors: 1, filename: 'test.ts' },
    { code: `type FetchFn = typeof globalThis.fetch`, errors: 1, filename: 'test.ts' },
    { code: `type GlobalHeaders = globalThis.Headers`, errors: 1, filename: 'test.ts' },
    { code: `type NodeGlobal = typeof global`, errors: 1, filename: 'test.ts' },
    { code: `globalThis.String`, errors: 1 },
    { code: `globalThis.String.fromCharCode(65)`, errors: 1 },
    { code: 'global.String.raw`a\\nb`', errors: 1 },
    { code: 'window.globalThis.String.raw`a\\nb`', errors: 1 },
    { code: `globalThis.foo`, errors: 1, languageOptions: { env: { es2024: true } } },
    { code: `global.foo`, errors: 1, languageOptions: { env: { node: true } } },
  ],
  valid: [
    `const globalThis = { value: 1 }; globalThis.value`,
    `const global = { value: 1 }; global.value`,
    `function run(globalThis, global) { return [globalThis.value, global.value] }`,
    `const holder = { globalThis: 1, global: 2 }; holder.globalThis; holder.global`,
    `window.matchMedia('(prefers-color-scheme: dark)')`,
    `self.postMessage({ ok: true })`,
    'globalThis.String.raw`a\\nb`',
    `globalThis.String.raw({ raw: ['a', 'b'] }, 1)`,
    `const raw = globalThis.String.raw`,
    `function run(window, self) { return [window.globalThis, self.globalThis, window.global, self.global] }`,
    { code: `interface Container { globalThis: string; global: string }`, filename: 'test.ts' },
    {
      code: `function run(globalThis: { value: number }, global: { value: number }) { type Value = typeof globalThis.value | typeof global.value }`,
      filename: 'test.ts',
    },
  ],
})
