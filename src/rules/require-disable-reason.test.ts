import { describe, expect, test } from 'vite-plus/test'

import { runRuleTest } from '#src/__fixtures__/run-rule-test.ts'

import { hasDisableReason, getOxlintDisableDirective, requireDisableReason as rule } from './require-disable-reason.ts'

describe('oxlint disable directive detection', () => {
  test('oxlint-disable matches', () => {
    expect(getOxlintDisableDirective(' oxlint-disable')).toBe('oxlint-disable')
  })

  test('oxlint-disable-next-line with rule matches', () => {
    expect(getOxlintDisableDirective(' oxlint-disable-next-line rules/no-let')).toBe('oxlint-disable-next-line')
  })

  test('oxlint-disable-line matches', () => {
    expect(getOxlintDisableDirective(' oxlint-disable-line rules/no-let')).toBe('oxlint-disable-line')
  })

  test('eslint-disable does not match', () => {
    expect(getOxlintDisableDirective(' eslint-disable')).toBeUndefined()
  })

  test('regular comment does not match', () => {
    expect(getOxlintDisableDirective(' some comment')).toBeUndefined()
  })
})

describe('disable reason detection', () => {
  test('comment with reason after " -- " matches', () => {
    expect(hasDisableReason(' oxlint-disable -- some reason here')).toBe(true)
  })

  test('comment without reason does not match', () => {
    expect(hasDisableReason(' oxlint-disable-next-line rules/no-let')).toBe(false)
  })

  test('double dash without trailing space does not match', () => {
    expect(hasDisableReason(' oxlint-disable --reason')).toBe(false)
  })

  test('double dash without leading space does not match', () => {
    expect(hasDisableReason(' oxlint-disable-- reason')).toBe(false)
  })
})

// oxlint-disable-next-line rules/require-vitest-hooks -- RuleTester registers Vitest cases during collection, before hooks run.
runRuleTest('require-disable-reason', rule, {
  invalid: [
    {
      code: '// oxlint-disable-next-line no-fetch\nfetch("x")',
      errors: 1,
      name: 'line oxlint-disable without reason is reported',
    },
    {
      code: '/* oxlint-disable no-fetch */\nfetch("x")',
      errors: 1,
      name: 'block oxlint-disable without reason is reported',
    },
  ],
  valid: [
    {
      code: '// oxlint-disable-next-line no-fetch -- bypass for external API\nfetch("x")',
      name: 'line oxlint-disable with reason is allowed',
    },
    {
      code: '/* oxlint-disable no-fetch -- anti-corruption boundary */\nfetch("x")',
      name: 'block oxlint-disable with reason is allowed',
    },
    { code: '// regular comment\nconst x = 1', name: 'non-directive comments are allowed' },
    { code: '// eslint-disable-next-line foo\nconst x = 1', name: 'eslint-disable directives are out of scope' },
  ],
})
