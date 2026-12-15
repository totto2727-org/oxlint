import { runRuleTest } from '#src/__fixtures__/run-rule-test.ts'

import { noForLoops } from './no-for-loops.ts'

runRuleTest('no-for-loops', noForLoops, {
  invalid: [
    {
      code: 'for (let i = 0; i < values.length; i++) visit(values[i])',
      errors: [{ message: /Effect provides `Array` combinators.*Never compromise.*Suppress this rule only/u }],
    },
    {
      code: 'for (const value of values) visit(value)',
      errors: [
        { message: /Effect provides `Array` \/ `Iterable` combinators.*Never compromise.*Suppress this rule only/u },
      ],
    },
    {
      code: 'for (const key in record) visit(key)',
      errors: [{ message: /Effect provides `Record` helpers.*Never compromise.*Suppress this rule only/u }],
    },
    {
      code: 'async function consume(source) { for await (const value of source) visit(value) }',
      errors: [{ message: /Effect provides `Stream\.runForEach`.*Never compromise.*Suppress this rule only/u }],
    },
  ],
  valid: [
    { code: 'const result = Array.map(values, transform)', name: 'a collection combinator is allowed' },
    { code: 'while (shouldRetry()) retry()', name: 'while loops are outside the scope of this rule' },
  ],
})
