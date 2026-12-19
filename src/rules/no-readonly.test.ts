import { runRuleTest } from '#src/__fixtures__/run-rule-test.ts'

import { noReadonly as rule } from './no-readonly.ts'

runRuleTest('no-readonly', rule, {
  invalid: [
    ...[
      'interface Person { readonly name: string }',
      'type Person = { readonly name: string }',
      'type Person = { readonly [key: string]: string }',
      'type Names = readonly string[]',
      'type Pair = readonly [string, string]',
      'type Locked<T> = { readonly [K in keyof T]: T[K] }',
      'type Locked<T> = { +readonly [K in keyof T]: T[K] }',
      'type Writable<T> = { -readonly [K in keyof T]: T[K] }',
      'class Person { private readonly name = "" }',
      'abstract class Person { abstract readonly name: string }',
      'class Person { constructor(public readonly name: string) {} }',
      'type Person = Readonly<{ name: string }>',
      'type Numbers = Readonly<number[]>',
      'type Pair = Readonly<[number, number]>',
      'type Names = ReadonlyArray<string>',
      'type Names = Array.ReadonlyArray<string>',
      'type Names = NonEmptyReadonlyArray<string>',
      'type Names = Array.NonEmptyReadonlyArray<string>',
      'type Config = ReadonlyRecord<string, number>',
      'type Config = Record.ReadonlyRecord<string, number>',
      'type Lookup = ReadonlyMap<string, number>',
      'type Tags = ReadonlySet<string>',
      'const values: ReadonlyArray<string> = []',
    ].map((code) => ({ code, errors: 1, filename: 'test.ts' })),
    {
      code: 'const fn = (items: Readonly<string[]>): ReadonlySet<string> => new Set(items)',
      errors: 2,
      filename: 'test.ts',
    },
    {
      code: 'interface Store { items: ReadonlyMap<string, Readonly<{ id: string }>> }',
      errors: 2,
      filename: 'test.ts',
    },
  ],
  valid: [
    'const Person = Schema.Struct({ name: Schema.String }); type Person = typeof Person.Type',
    'const Person = Schema.Struct({ name: Schema.String }); type Person = Schema.Schema.Type<typeof Person>',
    'const Names = Schema.Array(Schema.String); type Names = typeof Names.Type',
    'const NonEmptyNames = Schema.NonEmptyArray(Schema.String); type NonEmptyNames = Schema.Schema.Type<typeof NonEmptyNames>',
    'const Config = Schema.Record(Schema.String, Schema.Number); type Config = Schema.Schema.Type<typeof Config>',
    'type Lookup = Map<string, number>',
    'type Tags = Set<string>',
    'type Keys = keyof Person',
    'type Props = { readonly: boolean }',
    'const props = { readonly: true }',
    'const fixed = { name: "test" } as const',
    'class Person { constructor(public name: string) {} }',
  ].map((code) => ({ code, filename: 'test.ts' })),
})
