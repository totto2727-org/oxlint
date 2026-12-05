import type { Rule } from '@oxlint/plugins'
import { Array, Predicate } from 'effect'

import { getOxlintDisableDirective } from './require-disable-reason.ts'

export const requireDisableNextLine: Rule = {
  create(context) {
    return {
      'Program:exit'() {
        Array.forEach(context.sourceCode.getAllComments(), (comment) => {
          const directive = getOxlintDisableDirective(comment.value)
          if (Predicate.isNotNullish(directive) && directive !== 'oxlint-disable-next-line') {
            context.report({
              message: 'Place an oxlint-disable-next-line comment above each line that needs an exception.',
              node: comment,
            })
          }
        })
      },
    }
  },
  meta: { type: 'problem' },
}
