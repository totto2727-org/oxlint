import { describe, expect, test } from 'vite-plus/test'

import { runRuleTest } from '#src/__fixtures__/run-rule-test.ts'

import { getRuntimeMethod, noEffectRuntimeRun as rule } from './no-effect-runtime-run.ts'

describe('extraction of Effect runtime method names', () => {
  test('detects Effect.runPromise member expression', () => {
    expect(
      getRuntimeMethod({
        computed: false,
        object: { name: 'Effect', type: 'Identifier' },
        property: { name: 'runPromise', type: 'Identifier' },
        type: 'MemberExpression',
      }),
    ).toBe('runPromise')
  })

  test('detects runtime.runSync member expression by method name only', () => {
    expect(
      getRuntimeMethod({
        computed: false,
        object: { name: 'runtime', type: 'Identifier' },
        property: { name: 'runSync', type: 'Identifier' },
        type: 'MemberExpression',
      }),
    ).toBe('runSync')
  })
})

// oxlint-disable-next-line rules/require-vitest-hooks -- RuleTester registers cases synchronously during test collection.
runRuleTest('no-effect-runtime-run', rule, {
  invalid: [
    { code: 'const work = () => Effect.runPromise(program)', errors: 1, name: 'arrow function' },
    { code: 'function work() { return Effect.runPromiseExit(program) }', errors: 1, name: 'function declaration' },
    { code: 'const worker = { fetch() { return Effect.runSync(program) } }', errors: 1, name: 'object method' },
    { code: 'app.start(() => Effect.runFork(program))', errors: 1, name: 'callback at a module-level call' },
    { code: 'export const work = function () { NodeRuntime.runMain(program) }', errors: 1, name: 'function value' },
    { code: 'class Worker { data = runtime.runSync(handler) }', errors: 1, name: 'instance field initializer' },
    { code: 'class Worker { static { Effect.runSync(program) } }', errors: 1, name: 'static block' },
  ],
  valid: [
    { code: 'const work = () => program.pipe(Effect.provide(layer))', name: 'Effect composition is allowed' },
    { code: 'NodeRuntime.runMain(program)', name: 'direct entrypoint call' },
    { code: 'const data = await Effect.runPromise(program)', name: 'module initialization with top-level await' },
    { code: 'if (enable) { runtime.runSync(program) }', name: 'module-level conditional' },
  ],
})
