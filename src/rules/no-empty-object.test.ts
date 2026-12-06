import { runRuleTest } from '#src/__fixtures__/run-rule-test.ts'

import { noEmptyObject as rule } from './no-empty-object.ts'

const message = /Do not use an empty object literal/u

runRuleTest('no-empty-object', rule, {
  invalid: [
    {
      code: 'const value = {}',
      errors: [{ column: 14, endColumn: 16, line: 1, message }],
      filename: 'runtime.js',
    },
    ...[
      'const value = { /* comment only */ }',
      'const value = {\n}',
      'const value = (({}))',
      'const value = {} as object',
      'const value = <object>{}',
      'const value = {} satisfies object',
      'const value = {}!',
      'const value: {} = {}',
      'const value = { nested: {} }',
      'const value = [{}]',
      'const value = { ...{} }',
      'const {} = {}',
      'const fn = () => ({})',
      'const fn = () => { return {} }',
      'const fn = (value = {}) => value',
      'const fn = ({ value = {} }) => value',
      'const fn = ({ value } = {}) => value',
      'const value = source ?? {}',
      'const value = source || {}',
      'const value = flag ? source : {}',
      'call({})',
      'export default {}',
    ].map((code) => ({ code, errors: [message], filename: 'runtime.ts' })),
    { code: 'const view = <Item value={{}} />', errors: [message], filename: 'runtime.tsx' },
    { code: 'const value = { first: {}, second: {} }', errors: [message, message] },
  ],
  valid: [
    'const value = { count: 0 }',
    'const value = { count }',
    'const value = { [key]: count }',
    'const value = { get count() { return 0 } }',
    'const value = { method() {} }',
    'const value = { ...source }',
    'const {} = source',
    '({} = source)',
    'const fn = ({}) => source',
    'try { run() } catch ({}) {}',
    { code: 'type Shape = {}', filename: 'runtime.ts' },
    { code: 'interface Shape {}', filename: 'runtime.ts' },
    { code: 'declare const value: {}', filename: 'runtime.ts' },
    'const fn = () => {}',
    '{}',
    'class Empty {}',
    'export {}',
    'const text = "{}"',
  ],
})
