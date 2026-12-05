import { runRuleTest } from '#src/__fixtures__/run-rule-test.ts'

import { requireDisableNextLine as rule } from './require-disable-next-line.ts'

// oxlint-disable-next-line rules/require-vitest-hooks -- RuleTester registers cases synchronously during test collection.
runRuleTest('require-disable-next-line', rule, {
  invalid: [
    { code: '/* oxlint-disable -- all rules */\ndebugger', errors: 1 },
    { code: 'debugger // oxlint-disable-line rules/require-disable-next-line -- self', errors: 1 },
    { code: '// oxlint-disable no-debugger, no-console -- migration', errors: 1 },
    { code: 'debugger /* oxlint-disable-line no-debugger -- migration */', errors: 1 },
    { code: '<div>{/* oxlint-disable no-console -- migration */}</div>', errors: 1, filename: 'view.tsx' },
  ],
  valid: [
    '// oxlint-disable-next-line no-console -- boundary',
    '/* oxlint-disable-next-line no-console */',
    '// eslint-disable-line no-console',
    'const sample = "// oxlint-disable-line"',
    '/* Example:\noxlint-disable no-console */',
    { code: '<div>oxlint-disable-line</div>', filename: 'view.tsx' },
  ],
})
