import type { Rule } from '@oxlint/plugins'
import { Array } from 'effect'

export const matchesEslintDisable = (value: string): boolean =>
  /^\s*eslint-disable(?:-next-line|-line)?(?=\s|$)/u.test(value)

export const noEslintDisableComments: Rule = {
  create(context) {
    return {
      'Program:exit'() {
        const comments = context.sourceCode.getAllComments()
        Array.forEach(comments, (comment) => {
          const { value } = comment
          if (matchesEslintDisable(value)) {
            const fixed = value.replace('eslint-disable', 'oxlint-disable')
            context.report({
              fix(fixer) {
                if (!value.trimStart().startsWith('eslint-disable-next-line')) {
                  return []
                }
                const [start, end] = comment.range
                const prefix = comment.type === 'Block' ? '/*' : '//'
                const suffix = comment.type === 'Block' ? '*/' : ''
                return fixer.replaceTextRange([start, end], `${prefix}${fixed}${suffix}`)
              },
              message: 'Place an oxlint-disable-next-line comment above the affected line.',
              node: comment,
            })
          }
        })
      },
    }
  },
  meta: {
    fixable: 'code',
    type: 'problem',
  },
}
