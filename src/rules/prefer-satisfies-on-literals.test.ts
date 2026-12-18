import { runRuleTest } from '#src/__fixtures__/run-rule-test.ts'

import { preferSatisfiesOnLiterals as rule } from './prefer-satisfies-on-literals.ts'

runRuleTest('prefer-satisfies-on-literals', rule, {
  invalid: [
    {
      code: `const config = { host: 'localhost' } as Config`,
      errors: [
        {
          message:
            'Use `satisfies T`, an explicit variable type annotation, or `Array.empty<T>()` for empty arrays instead of `as T` on literal expressions so TypeScript validates the value against the target type. Never compromise: if this usage can be removed through any design change or refactoring, large or small, remove every occurrence. Suppress this rule only when application-level changes cannot resolve it, such as an external library type constraint.',
        },
      ],
      filename: 'test.ts',
    },
    { code: `const items = [1, 2] as number[]`, errors: 1, filename: 'test.ts' },
    { code: `const empty = [] as string[]`, errors: 1, filename: 'test.ts' },
    { code: `const role = 'admin' as Role`, errors: 1, filename: 'test.ts' },
    { code: `const count = 42 as UserId`, errors: 1, filename: 'test.ts' },
    { code: `const flag = true as Flag`, errors: 1, filename: 'test.ts' },
    { code: `const label = \`user-\${id}\` as Label`, errors: 1, filename: 'test.ts' },
    { code: `const wrapped = ({ a: 1 }) as Foo`, errors: 1, filename: 'test.ts' },
  ],
  valid: [
    `const config = { host: 'localhost' } satisfies Config`,
    `const config: Config = { host: 'localhost' }`,
    `const tuple = [1, 2] as const`,
    `const obj = { a: 1 } as const`,
    `const role = 'admin' as const`,
    `const label = \`user-\${id}\` as const`,
    `const emptyTyped: ReadonlyArray<string> = []`,
    `const emptyFromEffect = Array.empty<string>()`,
    `const parsed = unknownValue as Config`,
    `const result = getValue() as Result`,
  ].map((code) => ({ code, filename: 'test.ts' })),
})
