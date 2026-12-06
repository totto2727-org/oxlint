import { runRuleTest } from '#src/__fixtures__/run-rule-test.ts'

import { noEffectProvide as rule } from './no-effect-provide.ts'

const guidance =
  /requirements in leaf code.*composition roots and test harnesses legitimately provide dependencies.*each call there needs its own reasoned/u

// oxlint-disable-next-line rules/require-vitest-hooks -- RuleTester registers cases synchronously during test collection.
runRuleTest('no-effect-provide', rule, {
  invalid: [
    {
      code: `import { Effect } from 'effect'
program.pipe(
  Effect.
    provide(layer),
)`,
      errors: [{ column: 4, line: 4, message: guidance }],
      name: 'reports the member on its own line in a curried pipe',
    },
    {
      code: `import { Effect } from 'effect'
Effect.provide(program, layer)`,
      errors: [{ column: 7, line: 2, message: guidance }],
      filename: 'main.ts',
      name: 'reports direct provision in a composition root',
    },
    {
      code: `import { Effect } from 'effect'
test('workflow', () => Effect.provide(program, fixtureLayer))`,
      errors: 1,
      filename: 'workflow.test.ts',
      name: 'reports provision in a test harness',
    },
    {
      code: `import { Effect as Runtime } from 'effect'
Runtime.provideContext(program, context)
Runtime.setContext(program, context)
Runtime.provideService(program, Service, instance)
Runtime.provideServiceEffect(program, Service, acquire)
Runtime.updateContext(program, transform)
Runtime.updateService(program, Service, transform)
Runtime.updateServiceScoped(Service, transform)`,
      errors: 7,
      name: 'reports context and service operations through renamed imports',
    },
    {
      code: `import { Effect } from 'effect'
Effect.runForkWith(context)(program)
Effect.runCallbackWith(context)(program)
Effect.runPromiseWith(context)(program)
Effect.runPromiseExitWith(context)(program)
Effect.runSyncWith(context)(program)
Effect.runSyncExitWith(context)(program)`,
      errors: 6,
      name: 'reports runtime calls that explicitly supply a Context',
    },
    {
      code: `import { Effect } from 'effect'
// oxlint-disable-next-line rules/no-effect-provide -- This reason cannot cover both calls.
export const supplied = [Effect.provide(program, first), Effect.provide(program, second)]`,
      errors: 3,
      name: 'reports a next-line directive that would cover two provision calls',
    },
    {
      code: `import { Layer, Scope, Sink } from 'effect'
Layer.provide(layer, dependencies)
Layer.provideMerge(layer, dependencies)
Layer.updateService(layer, Service, transform)
Scope.provide(program, scope)
Scope.use(program, scope)
Sink.provideContext(sink, context)
Sink.provideService(sink, Service, instance)`,
      errors: 7,
      name: 'reports Layer, Scope and Sink operations',
    },
    {
      code: `import { Channel, Stream } from 'effect'
Channel.provide(channel, layer)
Channel.provideContext(channel, context)
Channel.provideService(channel, Service, instance)
Channel.provideServiceEffect(channel, Service, acquire)
Channel.updateContext(channel, transform)
Channel.updateService(channel, Service, transform)
Stream.provide(stream, layer)
Stream.provideContext(stream, context)
Stream.provideService(stream, Service, instance)
Stream.provideServiceEffect(stream, Service, acquire)
Stream.updateContext(stream, transform)
Stream.updateService(stream, Service, transform)`,
      errors: 12,
      name: 'reports all provision and environment updates on Stream and Channel',
    },
    {
      code: `import { Command as CLI } from 'effect/cli'
import * as HTTP from 'effect/http'
import { provideScope as applyScope } from 'effect/workflow/Workflow'
CLI.provide(command, layer)
CLI.provideSync(command, Service, instance)
CLI.provideEffect(command, Service, acquire)
HTTP.HttpRouter.provideRequest(layer)
applyScope(program)`,
      errors: 5,
      name: 'reports explicit dependency supply in Effect category modules',
    },
    {
      code: `import { provide as supply } from 'effect/Effect'
supply(layer)(program)`,
      errors: [{ column: 0, line: 2, message: guidance }],
      name: 'points to a renamed direct import and reports currying only once',
    },
    {
      code: `import * as Fx from 'effect/Effect'
Fx['provide'](program, layer)
Fx?.provide(program, layer)`,
      errors: 2,
      name: 'reports static computed and optional module member calls',
    },
    {
      code: `import * as Library from 'effect'
const operations = Library.Effect
const { ['provide']: attach } = operations
const { Layer: { provideMerge: add } } = Library
const install = attach
const override = operations.updateService
program.pipe(install(layer))
add(layer, dependencies)
override(program, Service, transform)
Library['Stream'].provide(stream, layer)`,
      errors: 4,
      name: 'follows const member and namespace aliases and nested destructuring',
    },
    {
      code: 'import { Effect } from "effect"; Effect[`provide`](layer)',
      errors: 1,
      name: 'reports a computed no-substitution template property',
    },
  ],
  valid: [
    {
      code: `import { Effect, Layer, Context } from 'effect'
Effect.service(Service)
Effect.scoped(program)
Layer.merge(layer, anotherLayer)
Layer.mergeAll(layer, anotherLayer)
Layer.succeed(Service, instance)
Context.make(Service, instance)
Context.add(context, Service, instance)
Context.merge(context, moreContext)`,
      name: 'allows requiring services, managing scopes and constructing Context or Layer values',
    },
    {
      code: `import { Command } from 'effect/cli'
Command.provideEffectDiscard(command, initialize)`,
      name: 'allows initialization that does not supply a service',
    },
    {
      code: `import { Effect, provide } from 'some-other-package'
import * as other from 'effect-other/Effect'
Effect.provide(program, layer)
other.provide(program, layer)
provide(program, layer)
registry.provide(program, implementation)`,
      name: 'ignores non-Effect providers even with identical names',
    },
    {
      code: `import { Effect } from 'effect'
import { provide as supply } from 'effect/Effect'
const operations = Effect
const { provide: attach } = operations
const run = (Effect, supply, attach) => {
  Effect.provide(program, layer)
  supply(program, layer)
  attach(program, layer)
}`,
      name: 'respects shadowing of imports and const aliases',
    },
    {
      code: `import type { Effect } from 'effect'
import { type provide as supply } from 'effect/Effect'
Effect.provide(program, layer)
supply(program, layer)`,
      filename: 'type-imports.ts',
      name: 'does not treat type imports as runtime bindings',
    },
    {
      code: `import { Effect } from 'effect'
const operationName = 'provide'
Effect[operationName](program, layer)`,
      name: 'does not guess a dynamic property name',
    },
    {
      code: `import { Effect } from 'effect'
const attach = Effect.provide
export { attach }`,
      name: 'does not report a reference until the operation is called',
    },
    {
      code: `const first = second
const second = first
first()`,
      name: 'ends a circular reference without mistaking it for an Effect binding',
    },
  ],
})
