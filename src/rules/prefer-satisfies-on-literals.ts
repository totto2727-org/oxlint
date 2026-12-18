import type { ESTree, Rule } from '@oxlint/plugins'

import { EFFECT_ALTERNATIVE_POLICY } from '#src/helpers.ts'

const LITERAL_NODE_TYPES = new Set(['ArrayExpression', 'Literal', 'ObjectExpression', 'TemplateLiteral'])

const GUIDANCE_MESSAGE = `Use \`satisfies T\`, an explicit variable type annotation, or \`Array.empty<T>()\` for empty arrays instead of \`as T\` on literal expressions so TypeScript validates the value against the target type. ${EFFECT_ALTERNATIVE_POLICY}`

const unwrapParentheses = (node: ESTree.Expression): ESTree.Expression =>
  node.type === 'ParenthesizedExpression' ? unwrapParentheses(node.expression) : node

const isAsConst = (annotation: ESTree.TSAsExpression['typeAnnotation']): boolean =>
  annotation.type === 'TSTypeReference' &&
  annotation.typeName.type === 'Identifier' &&
  annotation.typeName.name === 'const'

export const preferSatisfiesOnLiterals: Rule = {
  create({ report }) {
    return {
      TSAsExpression(node) {
        if (isAsConst(node.typeAnnotation)) {
          return
        }
        const target = unwrapParentheses(node.expression)
        if (!LITERAL_NODE_TYPES.has(target.type)) {
          return
        }
        report({ message: GUIDANCE_MESSAGE, node })
      },
    }
  },
  meta: { type: 'suggestion' },
}
