import { runRuleTest } from '#src/__fixtures__/run-rule-test.ts'

import { consistentImportExtension as rule } from './consistent-import-extension.ts'

const moduleFamilies = [
  ['mjs', 'mts'],
  ['cjs', 'cts'],
] as const
const statements = [
  (specifier: string) => `import '${specifier}'`,
  (specifier: string) => `export * from '${specifier}'`,
  (specifier: string) => `export { value } from '${specifier}'`,
  (specifier: string) => `import('${specifier}')`,
]

runRuleTest('consistent-import-extension', rule, {
  invalid: [
    ...moduleFamilies.flatMap(([javascript, typescript]) =>
      statements.flatMap((statement) => [
        {
          code: statement(`../nested/module.${javascript}?raw#part`),
          errors: 1,
          output: statement(`../nested/module.${typescript}?raw#part`),
        },
        {
          code: statement(`#@/module.${typescript}#part?raw`),
          errors: 1,
          options: [{ mode: 'js' }],
          output: statement(`#@/module.${javascript}#part?raw`),
        },
      ]),
    ),
    { code: "import './foo.js'", errors: 1, output: "import './foo.ts'" },
    { code: "import './foo.jsx'", errors: 1, output: "import './foo.tsx'" },
    { code: "export { foo } from '../foo.js?raw#part'", errors: 1, output: "export { foo } from '../foo.ts?raw#part'" },
    { code: "export * from '#@/foo.jsx#part?raw'", errors: 1, output: "export * from '#@/foo.tsx#part?raw'" },
    { code: 'import("./foo.js?raw")', errors: 1, output: 'import("./foo.ts?raw")' },
    // oxlint-disable-next-line rules/no-empty-object -- Verify that an empty rule option object falls back to the default mode.
    { code: "import './foo.js'", errors: 1, options: [{}], output: "import './foo.ts'" },
    { code: "import './foo.jsx'", errors: 1, options: [{ mode: 'ts' }], output: "import './foo.tsx'" },
    ...['jsx', 'ts', 'tsx'].map((extension) => ({
      code: `import './foo.${extension}?raw#part'`,
      errors: 1,
      options: [{ mode: 'js' }],
      output: "import './foo.js?raw#part'",
    })),
    { code: "export * from '#/foo.tsx'", errors: 1, options: [{ mode: 'js' }], output: "export * from '#/foo.js'" },
    { code: "import('../foo.ts')", errors: 1, options: [{ mode: 'js' }], output: "import('../foo.js')" },
    {
      code: globalThis.String.raw`import './it\'s.js'`,
      errors: 1,
      output: globalThis.String.raw`import './it\'s.ts'`,
    },
    { code: globalThis.String.raw`import './foo\u002Ejs'`, errors: 1, output: "import './foo.ts'" },
    { code: 'import("./it\\\"s.js")', errors: 1, output: 'import("./it\\\"s.ts")' },
  ],
  valid: [
    ...moduleFamilies.flatMap(([javascript, typescript]) =>
      statements.flatMap((statement) => [
        statement(`./module.${typescript}?raw#part`),
        { code: statement(`#@/module.${javascript}?raw#part`), options: [{ mode: 'js' }] },
      ]),
    ),
    "import './foo.ts'",
    "import './foo.tsx?raw#part'",
    { code: "import './foo.js?raw'", options: [{ mode: 'js' }] },
    "import './foo'",
    "import './foo/'",
    "import './asset.svg?name=foo.js'",
    "import './data.json'",
    "import './foo.mts'",
    "import './foo.cts'",
    "import 'package/file.mjs'",
    "import '##storybook/foo.cjs'",
    "import './asset.css?name=foo.mjs'",
    "import 'package/file.js'",
    "import '##storybook/foo.js'",
    "import '/absolute/foo.js'",
    'import(variable)',
    'import(`./foo.js`)',
    'export const foo = 1',
  ],
})
