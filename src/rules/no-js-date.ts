import type { Context, Rule } from '@oxlint/plugins'
import { Predicate } from 'effect'

import { buildEffectAlternativeMessage, isReportable } from '#src/helpers.ts'

const FORBIDDEN_DATE_STATIC_METHODS: ReadonlySet<string> = new Set(['now', 'parse', 'UTC'])

export const isDateIdentifier = (node: unknown): boolean =>
  Predicate.isObject(node) && node['type'] === 'Identifier' && node['name'] === 'Date'

export const getForbiddenDateStaticMethod = (node: unknown): string | undefined => {
  if (
    Predicate.isObject(node) &&
    node['type'] === 'MemberExpression' &&
    node['computed'] !== true &&
    isDateIdentifier(node['object']) &&
    Predicate.isObject(node['property']) &&
    node['property']['type'] === 'Identifier' &&
    Predicate.isString(node['property']['name']) &&
    FORBIDDEN_DATE_STATIC_METHODS.has(node['property']['name'])
  ) {
    return node['property']['name']
  }
  return undefined
}

export const noJsDate: Rule = {
  create(context: Context) {
    return {
      MemberExpression(node: unknown) {
        if (!isReportable(node)) {
          return
        }
        const method = getForbiddenDateStaticMethod(node)
        if (Predicate.isNotNullish(method)) {
          context.report({
            message: buildEffectAlternativeMessage({
              alternative: '`DateTime` / `Duration`',
              banned: `\`Date.${method}()\``,
            }),
            node,
          })
        }
      },
      NewExpression(node: unknown) {
        if (!isReportable(node)) {
          return
        }
        if (Predicate.isObject(node) && isDateIdentifier(node['callee'])) {
          context.report({
            message: buildEffectAlternativeMessage({
              alternative: '`DateTime` / `Duration`',
              banned: '`new Date()`',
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
