import { runRuleTest } from '#src/__fixtures__/run-rule-test.ts'

import { noSwitch as rule } from './no-switch.ts'

runRuleTest('no-switch', rule, {
  invalid: [
    {
      code: `switch (kind) { case 'a': return 1; default: return 0 }`,
      errors: [
        {
          message:
            'Effect provides `Match` (`Match.value`, `Match.tag`, `Match.tagsExhaustive`, `Match.literalsExhaustive`, `Match.exhaustive`); always use it instead of `switch` statements. Never compromise: if this usage can be removed through any design change or refactoring, large or small, remove every occurrence. Suppress this rule only when application-level changes cannot resolve it, such as an external library type constraint.',
        },
      ],
    },
    {
      code: `switch (value._tag) { case 'Ok': break; case 'Err': break }`,
      errors: 1,
    },
  ],
  valid: [
    `import { Match } from 'effect'; Match.value(kind).pipe(Match.when('a', () => 1), Match.orElse(() => 0))`,
    `if (kind === 'a') { return 1 } else { return 0 }`,
  ],
})
