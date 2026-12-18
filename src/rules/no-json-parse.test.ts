import { runRuleTest } from '#src/__fixtures__/run-rule-test.ts'

import { noJsonParse as rule } from './no-json-parse.ts'

runRuleTest('no-json-parse', rule, {
  invalid: [
    {
      code: `JSON.parse(input)`,
      errors: [
        {
          message:
            'Effect provides `Schema.fromJsonString(...)` with `Schema.decodeUnknownEffect` or `Schema.decodeEffect`; always use it instead of global `JSON.parse(...)`. Never compromise: if this usage can be removed through any design change or refactoring, large or small, remove every occurrence. Suppress this rule only when application-level changes cannot resolve it, such as an external library type constraint.',
        },
      ],
    },
    { code: `globalThis.JSON.parse(input)`, errors: 1 },
    { code: `window.JSON.parse(input)`, errors: 1 },
    { code: `self.JSON.parse(input)`, errors: 1 },
    { code: `global.JSON.parse(input)`, errors: 1 },
    { code: `JSON['parse'](input)`, errors: 1 },
    { code: `globalThis['JSON']['parse'](input)`, errors: 1 },
    { code: `(JSON as typeof JSON).parse(input)`, errors: 1, filename: 'test.ts' },
    { code: `JSON.parse(input, reviver)`, errors: 1 },
  ],
  valid: [
    `JSON.stringify(value)`,
    `globalThis.JSON.stringify(value)`,
    { code: `const JSON = { parse: (value: string) => value }; JSON.parse(input)`, filename: 'test.ts' },
    { code: `function run(JSON: { parse: (s: string) => unknown }) { return JSON.parse(input) }`, filename: 'test.ts' },
    {
      code: `const globalThis = { JSON: { parse: (s: string) => s } }; globalThis.JSON.parse(input)`,
      filename: 'test.ts',
    },
    `parser.parse(input)`,
    `Schema.decodeUnknownEffect(Schema.fromJsonString(Payload))(input)`,
  ],
})
