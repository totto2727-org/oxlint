import type { Rule } from '@oxlint/plugins'
import { Array } from 'effect'

export const noEmptyObject: Rule = {
  create({ report }) {
    return {
      ObjectExpression(node) {
        if (Array.isArrayEmpty(node.properties)) {
          report({
            message:
              'Do not use an empty object literal. Model absence explicitly. If a host or protocol requires this literal, disable this rule on that line and explain the requirement.',
            node,
          })
        }
      },
    }
  },
  meta: { type: 'suggestion' },
}
