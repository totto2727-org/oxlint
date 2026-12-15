import type { Context, Rule } from '@oxlint/plugins'
import { Predicate } from 'effect'

import { buildEffectAlternativeMessage, isReportable } from '#src/helpers.ts'

import { classifySizeComparison } from './force-array-empty.ts'

export const isIterableSizeCall = (node: unknown): boolean =>
  Predicate.isObject(node) &&
  node['type'] === 'CallExpression' &&
  Predicate.isObject(node['callee']) &&
  node['callee']['type'] === 'MemberExpression' &&
  node['callee']['computed'] !== true &&
  Predicate.isObject(node['callee']['object']) &&
  node['callee']['object']['type'] === 'Identifier' &&
  node['callee']['object']['name'] === 'Iterable' &&
  Predicate.isObject(node['callee']['property']) &&
  node['callee']['property']['type'] === 'Identifier' &&
  node['callee']['property']['name'] === 'size'

export const forceIterableEmpty: Rule = {
  create(context: Context) {
    return {
      BinaryExpression(node: unknown) {
        if (!isReportable(node)) {
          return
        }
        const kind = classifySizeComparison(node, isIterableSizeCall)
        if (Predicate.isNullish(kind)) {
          return
        }
        const message = buildEffectAlternativeMessage({
          alternative: kind === 'empty' ? '`Iterable.isEmpty()`' : '`!Iterable.isEmpty()`',
          banned: kind === 'empty' ? '`Iterable.size() === 0` comparison' : '`Iterable.size()` comparison',
        })
        context.report({
          message,
          node,
        })
      },
    }
  },
  meta: {
    type: 'problem',
  },
}
