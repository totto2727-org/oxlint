import type { Context, Rule } from '@oxlint/plugins'
import { Predicate } from 'effect'

import { buildEffectAlternativeMessage, isReportable } from '#src/helpers.ts'

const NULLISH_PREDICATE_METHODS = new Set(['isNull', 'isNotNull', 'isUndefined', 'isNotUndefined'])

export const getNullishPredicateMember = (node: unknown): string | undefined => {
  if (
    !Predicate.isObject(node) ||
    !Predicate.isObject(node['object']) ||
    node['object']['type'] !== 'Identifier' ||
    node['object']['name'] !== 'Predicate' ||
    !Predicate.isObject(node['property']) ||
    node['property']['type'] !== 'Identifier' ||
    !Predicate.isString(node['property']['name'])
  ) {
    return undefined
  }
  const { name } = node['property']
  return NULLISH_PREDICATE_METHODS.has(name) ? name : undefined
}

export const preferIsNullish: Rule = {
  create(context: Context) {
    return {
      MemberExpression(node: unknown) {
        if (!isReportable(node)) {
          return
        }
        const method = getNullishPredicateMember(node)
        if (Predicate.isNullish(method)) {
          return
        }
        const recommended = method.startsWith('isNot') ? 'isNotNullish' : 'isNullish'
        context.report({
          message: buildEffectAlternativeMessage({
            alternative: `\`Predicate.${recommended}\` to treat \`null\` and \`undefined\` uniformly`,
            banned: `\`Predicate.${method}\``,
          }),
          node,
        })
      },
    }
  },
  meta: {
    type: 'suggestion',
  },
}
