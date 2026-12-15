import type { Context, Rule } from '@oxlint/plugins'
import { Predicate, String } from 'effect'

import { buildEffectAlternativeMessage, isEqualityOperator, isReportable } from '#src/helpers.ts'

export const isEmptyStringLiteral = (node: unknown): boolean =>
  Predicate.isObject(node) &&
  node['type'] === 'Literal' &&
  Predicate.isString(node['value']) &&
  String.isEmpty(node['value'])

export const forceStringEmpty: Rule = {
  create(context: Context) {
    return {
      BinaryExpression(node: unknown) {
        if (!isReportable(node)) {
          return
        }
        if (Predicate.isObject(node) && isEqualityOperator(node['operator'])) {
          const leftEmpty = isEmptyStringLiteral(node['left'])
          const rightEmpty = isEmptyStringLiteral(node['right'])
          if (!leftEmpty && !rightEmpty) {
            return
          }
          const isEquality = node['operator'] === '==' || node['operator'] === '==='
          const predicateFn = isEquality ? 'String.isEmpty' : 'String.isNonEmpty'
          context.report({
            message: buildEffectAlternativeMessage({
              alternative: `\`${predicateFn}()\``,
              banned: 'direct empty string comparison',
            }),
            node,
          })
        }
      },
    }
  },
  meta: {
    type: 'problem',
  },
}
