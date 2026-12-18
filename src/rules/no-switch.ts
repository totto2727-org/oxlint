import type { Rule } from '@oxlint/plugins'

import { buildEffectAlternativeMessage } from '#src/helpers.ts'

const SWITCH_MESSAGE = buildEffectAlternativeMessage({
  alternative:
    '`Match` (`Match.value`, `Match.tag`, `Match.tagsExhaustive`, `Match.literalsExhaustive`, `Match.exhaustive`)',
  banned: '`switch` statements',
})

export const noSwitch: Rule = {
  create({ report }) {
    return {
      SwitchStatement(node) {
        report({ message: SWITCH_MESSAGE, node })
      },
    }
  },
  meta: { type: 'suggestion' },
}
