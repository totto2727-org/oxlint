import type { Context, Rule } from '@oxlint/plugins'
import { Predicate } from 'effect'

import { buildEffectAlternativeMessage, isReportable } from '#src/helpers.ts'

const NO_INSTANCEOF_ERROR_MESSAGE = buildEffectAlternativeMessage({
  alternative: 'tagged errors (`Data.TaggedError` / `Schema.TaggedError`), `Cause`, and `Predicate.isError`',
  banned: '`instanceof Error`',
  detail: 'Preserve caught values as the `cause` of a tagged error.',
})

const getIdentifierName = (node: unknown): string | undefined =>
  Predicate.isObject(node) && node['type'] === 'Identifier' && Predicate.isString(node['name'])
    ? node['name']
    : undefined

export const isInstanceofError = (node: unknown): boolean =>
  Predicate.isObject(node) &&
  node['type'] === 'BinaryExpression' &&
  node['operator'] === 'instanceof' &&
  getIdentifierName(node['right']) === 'Error'

export const noInstanceofError: Rule = {
  create(context: Context) {
    return {
      BinaryExpression(node: unknown) {
        if (!isReportable(node) || !isInstanceofError(node)) {
          return
        }
        context.report({ message: NO_INSTANCEOF_ERROR_MESSAGE, node })
      },
    }
  },
  meta: {
    type: 'problem',
  },
}
