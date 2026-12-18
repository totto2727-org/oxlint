import type { ESTree, Rule } from '@oxlint/plugins'
import { Predicate } from 'effect'

import { unwrapExpression } from '#src/effect-method.ts'
import { buildEffectAlternativeMessage } from '#src/helpers.ts'

const SCHEMA_FORMAT_MESSAGE = buildEffectAlternativeMessage({
  alternative: 'named `Schema` definitions (with length or range constraints)',
  banned: 'inline `RegExp.prototype.test` input validation',
})

const isEffectFailCall = (expression: ESTree.Expression | null | undefined): boolean => {
  if (Predicate.isNullish(expression)) {
    return false
  }
  const target = unwrapExpression(expression)
  if (target.type !== 'CallExpression' || target.callee.type === 'Super') {
    return false
  }
  const callee = unwrapExpression(target.callee)
  return (
    callee.type === 'MemberExpression' &&
    !callee.computed &&
    callee.object.type === 'Identifier' &&
    callee.object.name === 'Effect' &&
    callee.property.type === 'Identifier' &&
    callee.property.name === 'fail'
  )
}

const rejectsInput = (statement: ESTree.Statement): boolean => {
  if (statement.type === 'BlockStatement') {
    return statement.body.some((item) => rejectsInput(item))
  }
  if (statement.type === 'ThrowStatement') {
    return true
  }
  if (statement.type !== 'ReturnStatement') {
    return false
  }
  const result = statement.argument
  if (isEffectFailCall(result)) {
    return true
  }
  return (
    result?.type === 'YieldExpression' &&
    result.delegate &&
    (result.argument?.type === 'NewExpression' || isEffectFailCall(result.argument))
  )
}

const regexTest = (expression: ESTree.Expression): ESTree.CallExpression | undefined => {
  if (expression.type === 'UnaryExpression' && expression.operator === '!') {
    return regexTest(expression.argument)
  }
  if (expression.type === 'LogicalExpression' && expression.operator === '||') {
    return regexTest(expression.left) ?? regexTest(expression.right)
  }
  if (expression.type !== 'CallExpression') {
    return undefined
  }
  const { callee } = expression
  return callee.type === 'MemberExpression' &&
    !callee.computed &&
    callee.property.type === 'Identifier' &&
    callee.property.name === 'test' &&
    callee.object.type === 'Literal' &&
    'regex' in callee.object
    ? expression
    : undefined
}

export const preferSchemaFormatValidation: Rule = {
  create(context) {
    return {
      IfStatement(node) {
        const test = regexTest(node.test)
        if (test && rejectsInput(node.consequent)) {
          context.report({
            message: SCHEMA_FORMAT_MESSAGE,
            node: test,
          })
        }
      },
    }
  },
  meta: { type: 'suggestion' },
}
