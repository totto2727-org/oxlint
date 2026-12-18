import { runRuleTest } from '#src/__fixtures__/run-rule-test.ts'

import { noTemplatePathConcat as rule } from './no-template-path-concat.ts'

runRuleTest('no-template-path-concat', rule, {
  invalid: [
    {
      code: `\`\${import.meta.dirname}/plugin.js\``,
      errors: [
        {
          message:
            'Effect provides `Path.Path` from `effect` (`path.join`, `path.resolve`, `path.resolveWithin`, with `Path.layer` or `NodePath.layer` from `@effect/platform-node`); always use it instead of string or template path concatenation with `import.meta.dirname`, `import.meta.filename`, `__dirname`, `__filename`, or `process.cwd()`. Never compromise: if this usage can be removed through any design change or refactoring, large or small, remove every occurrence. Suppress this rule only when application-level changes cannot resolve it, such as an external library type constraint.',
        },
      ],
    },
    { code: `\`\${import.meta.filename}/../other.ts\``, errors: 1 },
    { code: `\`\${__dirname}/fixtures/data.json\``, errors: 1 },
    { code: `\`\${__filename}/../config.json\``, errors: 1 },
    { code: `\`\${process.cwd()}/dist/index.js\``, errors: 1 },
    { code: `\`\${process.cwd()}\\\\config\\\\app.json\``, errors: 1 },
    { code: `\`\${globalThis.process.cwd()}/out\``, errors: 1 },
    { code: `import.meta.dirname + '/plugin.js'`, errors: 1 },
    { code: `__dirname + '/fixtures/' + name`, errors: 1 },
    { code: `process.cwd() + '\\\\dist'`, errors: 1 },
    { code: `'prefix/' + __dirname`, errors: 1 },
  ],
  valid: [
    `path.join(import.meta.dirname, 'plugin.js')`,
    `path.resolve(process.cwd(), 'dist', 'index.js')`,
    `\`Running in \${process.cwd()}\``,
    `\`Loaded from \${import.meta.filename}\``,
    `'dir: ' + __dirname`,
    `\`\${baseDir}/file.ts\``,
    `raw\`\${import.meta.dirname}/plugin.js\``,
  ],
})
