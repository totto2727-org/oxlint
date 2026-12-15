import { runRuleTest } from '#src/__fixtures__/run-rule-test.ts'

import { noAwaitPromiseResolve } from './no-await-promise-resolve.ts'

runRuleTest('no-await-promise-resolve', noAwaitPromiseResolve, {
  invalid: [
    {
      code: 'const fn = async () => { await Promise.resolve() }',
      errors: [{ message: /Effect provides .*require-await.*Never compromise.*Suppress this rule only/u }],
    },
    { code: 'const fn = async (value: number) => await Promise.resolve(value)', errors: 1, filename: 'app.ts' },
    { code: 'const fn = async () => { await Promise.reject() }', errors: 1 },
    { code: 'const fn = async (err: unknown) => { await Promise.reject(err) }', errors: 1, filename: 'app.ts' },
    { code: 'const fn = async () => { await globalThis.Promise.resolve() }', errors: 1 },
    { code: 'const fn = async () => { await globalThis.Promise.reject(new Error("boom")) }', errors: 1 },
    { code: 'const fn = async () => { await self.Promise.resolve(1) }', errors: 1 },
    { code: 'const fn = async () => { await self.Promise.reject(1) }', errors: 1 },
    { code: 'const fn = async () => { await window.Promise.resolve(1) }', errors: 1 },
    { code: 'const fn = async () => { await window.Promise.reject(1) }', errors: 1 },
    { code: 'const fn = async () => { await global.Promise.resolve(1) }', errors: 1 },
    { code: 'const fn = async () => { await global.Promise.reject(1) }', errors: 1 },
    { code: "const fn = async () => { await Promise['resolve']() }", errors: 1 },
    { code: 'const fn = async () => { await Promise[`reject`](1) }', errors: 1 },
    { code: "const fn = async () => { await globalThis['Promise']['resolve']() }", errors: 1 },
    { code: 'const fn = async () => { await globalThis[`Promise`][`reject`]() }', errors: 1 },
    { code: 'const fn = async () => { await (Promise.resolve(1)) }', errors: 1 },
    { code: 'const fn = async () => { await (Promise.resolve)(1) }', errors: 1 },
    { code: 'const fn = async () => { await (globalThis.Promise).resolve(1) }', errors: 1 },
    {
      code: 'const fn = async () => { await (Promise.resolve(1) as Promise<number>) }',
      errors: 1,
      filename: 'app.ts',
    },
    {
      code: 'const fn = async () => { await (Promise.resolve(1) satisfies Promise<number>) }',
      errors: 1,
      filename: 'app.ts',
    },
    {
      code: 'const fn = async () => { await (globalThis as typeof globalThis).Promise.resolve() }',
      errors: 1,
      filename: 'app.ts',
    },
    {
      code: 'const fn = async () => { await Promise.resolve<number>(1) }',
      errors: 1,
      filename: 'app.ts',
    },
    {
      code: 'const fn = async () => { await Promise.resolve?.() }',
      errors: 1,
    },
    {
      code: 'const fn = async () => { await globalThis?.Promise?.reject?.(1) }',
      errors: 1,
    },
    {
      code: 'await Promise.resolve()',
      errors: 1,
      languageOptions: { env: { es2024: true } },
    },
    {
      code: 'await globalThis.Promise.reject(1)',
      errors: 1,
      languageOptions: { env: { browser: true, es2024: true } },
    },
  ],
  valid: [
    {
      code: 'const Promise = { resolve: () => 1, reject: () => 2 }; const fn = async () => { await Promise.resolve(); await Promise.reject() }',
    },
    {
      code: 'const fn = async (Promise: { resolve: () => unknown }) => { await Promise.resolve() }',
      filename: 'app.ts',
    },
    {
      code: 'function local(globalThis, self, window, global) { return async () => { await globalThis.Promise.resolve(); await self.Promise.reject(); await window.Promise.resolve(); await global.Promise.reject() } }',
    },
    { code: 'const fn = async (tasks: Promise<number>[]) => await Promise.all(tasks)', filename: 'app.ts' },
    { code: 'const fn = async (tasks: Promise<number>[]) => await Promise.race(tasks)', filename: 'app.ts' },
    { code: 'const fn = async (tasks: Promise<number>[]) => await Promise.allSettled(tasks)', filename: 'app.ts' },
    { code: 'const fn = async (tasks: Promise<number>[]) => await Promise.any(tasks)', filename: 'app.ts' },
    { code: 'const fn = async (somePromise: Promise<string>) => await somePromise', filename: 'app.ts' },
    { code: 'const fn = async () => await fetch("https://example.com")' },
    {
      code: 'const fn = async (custom: { resolve: () => Promise<void> }) => { await custom.resolve() }',
      filename: 'app.ts',
    },
    {
      code: 'const fn = async (obj: { Promise: { resolve: () => Promise<void> } }) => { await obj.Promise.resolve() }',
      filename: 'app.ts',
    },
    { code: 'const p = Promise.resolve(1); const q = Promise.reject(new Error("boom"))' },
    {
      code: 'const fn = () => Promise.resolve(1); const fail = (err: unknown) => Promise.reject(err)',
      filename: 'app.ts',
    },
    { code: 'const fn = async () => { await Promise.resolve(1).then((x) => x + 1) }' },
  ],
})
