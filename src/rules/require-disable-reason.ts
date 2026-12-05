import type { Rule } from '@oxlint/plugins'
import { Array, Predicate } from 'effect'

const OXLINT_DISABLE_DIRECTIVE_RE = /^\s*(?<directive>oxlint-disable(?:-next-line|-line)?)(?=\s|$)/u
const DISABLE_REASON_RE = /\s--\s+\S/u

export const getOxlintDisableDirective = (value: string): string | undefined =>
  OXLINT_DISABLE_DIRECTIVE_RE.exec(value)?.groups?.['directive']

export const hasDisableReason = (value: string): boolean => DISABLE_REASON_RE.test(value)

export const requireDisableReason: Rule = {
  create(context) {
    return {
      'Program:exit'() {
        const comments = context.sourceCode.getAllComments()
        Array.forEach(comments, (comment) => {
          const { value } = comment
          if (Predicate.isNotNullish(getOxlintDisableDirective(value)) && !hasDisableReason(value)) {
            context.report({
              message: 'oxlint-disable comments must include a reason in the form `<disable directive> -- <reason>`.',
              node: comment,
            })
          }
        })
      },
    }
  },
  meta: {
    type: 'problem',
  },
}
