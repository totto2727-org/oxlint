import { runRuleTest } from '#src/__fixtures__/run-rule-test.ts'

import { noLayerMerge as rule } from './no-layer-merge.ts'

const guidance = /Avoid `Layer\.merge` and `Layer\.mergeAll`.*Layer\.provideMerge.*composition root/u

runRuleTest('no-layer-merge', rule, {
  invalid: [
    {
      code: `import { Layer } from 'effect'
Layer.merge(first, second)
Layer.mergeAll(first, second, third)`,
      errors: [
        { column: 6, line: 2, message: guidance },
        { column: 6, line: 3, message: guidance },
      ],
      name: 'reports direct Layer.merge and Layer.mergeAll calls',
    },
    {
      code: `import { Layer } from 'effect'
first.pipe(
  Layer.
    merge(second),
)`,
      errors: [{ column: 4, line: 4, message: guidance }],
      name: 'reports the member on its own line in a curried pipe',
    },
    {
      code: `import { Layer, pipe } from 'effect'
pipe(first, Layer.merge(second))`,
      errors: [{ column: 18, line: 2, message: guidance }],
      name: 'reports Layer.merge inside pipe()',
    },
    {
      code: `import { Layer } from 'effect'
Layer.merge(second)(first)`,
      errors: [{ column: 6, line: 2, message: guidance }],
      name: 'reports curried Layer.merge only once',
    },
    {
      code: `import { Layer as L } from 'effect'
L.merge(first, second)
L.mergeAll(first, second)`,
      errors: 2,
      name: 'reports renamed Layer imports from effect',
    },
    {
      code: `import * as EffectLib from 'effect'
EffectLib.Layer.merge(first, second)
EffectLib.Layer.mergeAll(first, second)`,
      errors: 2,
      name: 'reports namespace imports from effect',
    },
    {
      code: `import * as L from 'effect/Layer'
L.merge(first, second)
L.mergeAll(first, second)`,
      errors: 2,
      name: 'reports namespace imports from effect/Layer',
    },
    {
      code: `import { merge, mergeAll } from 'effect/Layer'
merge(first, second)
mergeAll(first, second)`,
      errors: [
        { column: 0, line: 2, message: guidance },
        { column: 0, line: 3, message: guidance },
      ],
      name: 'reports direct named imports from effect/Layer',
    },
    {
      code: `import { merge as combine, mergeAll as combineAll } from 'effect/Layer'
combine(second)(first)
combineAll(first, second)`,
      errors: [
        { column: 0, line: 2, message: guidance },
        { column: 0, line: 3, message: guidance },
      ],
      name: 'reports renamed named imports from effect/Layer and currying only once',
    },
    {
      code: `import { Layer } from 'effect'
Layer['merge'](first, second)
Layer?.mergeAll(first, second)
Layer[\`merge\`](first, second)`,
      errors: 3,
      name: 'reports static computed, optional, and no-substitution template calls',
    },
    {
      code: `import * as Library from 'effect'
const layerModule = Library.Layer
const { ['merge']: combine } = layerModule
const { Layer: { mergeAll: combineAll } } = Library
const join = combine
first.pipe(join(second))
combineAll(first, second)`,
      errors: 2,
      name: 'follows const member and namespace aliases and nested destructuring',
    },
  ],
  valid: [
    {
      code: `import { Layer } from 'effect'
Layer.provideMerge(first, second)
first.pipe(Layer.provideMerge(second))
Layer.provide(first, second)
Layer.succeed(Service, instance)
Layer.effect(Service, acquire)`,
      name: 'allows Layer.provideMerge and other Layer combinators',
    },
    {
      code: `import { Context, Stream } from 'effect'
Context.merge(first, second)
Stream.merge(first, second)
Stream.mergeAll([first, second], { concurrency: 2 })`,
      name: 'ignores merge and mergeAll on other Effect modules',
    },
    {
      code: `import { Layer, merge, mergeAll } from 'some-other-package'
import * as other from 'effect-other/Layer'
Layer.merge(first, second)
Layer.mergeAll(first, second)
other.merge(first, second)
other.mergeAll(first, second)
merge(first, second)
mergeAll(first, second)
registry.merge(first, second)
registry.mergeAll(first, second)`,
      name: 'ignores non-Effect Layer objects and unrelated merge functions',
    },
    {
      code: `import { Layer } from 'effect'
import { merge as combine } from 'effect/Layer'
const layerModule = Layer
const { merge: join } = layerModule
const run = (Layer, combine, join) => {
  Layer.merge(first, second)
  Layer.mergeAll(first, second)
  combine(first, second)
  join(first, second)
}`,
      name: 'respects shadowing of imports and const aliases',
    },
    {
      code: `import type { Layer } from 'effect'
import { type merge as combine } from 'effect/Layer'
Layer.merge(first, second)
combine(first, second)`,
      filename: 'type-imports.ts',
      name: 'does not treat type imports as runtime bindings',
    },
    {
      code: `import { Layer } from 'effect'
const operationName = 'merge'
Layer[operationName](first, second)`,
      name: 'does not guess a dynamic property name',
    },
    {
      code: `import { Layer } from 'effect'
const combine = Layer.merge
export { combine }`,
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
