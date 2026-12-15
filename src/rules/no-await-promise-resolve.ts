import type { ESTree, Rule, SourceCode } from '@oxlint/plugins'
import { Array, Predicate } from 'effect'

import { fieldName, unwrapExpression } from '#src/effect-method.ts'
import { buildEffectAlternativeMessage } from '#src/helpers.ts'

const GLOBAL_RECEIVERS = new Set(['globalThis', 'global', 'self', 'window'])
const PROMISE_SETTLERS = new Set(['resolve', 'reject'])
const GUIDANCE_MESSAGE = buildEffectAlternativeMessage({
  alternative: '`Effect.succeed` / `Effect.fail` (or synchronous functions without `async`)',
  banned: '`await Promise.resolve(...)` and `await Promise.reject(...)`',
  detail:
    'Do not add a dummy `await` to satisfy `require-await`; remove the unnecessary `async` modifier or return a direct value.',
})

const staticPropertyName = (key: ESTree.Node, computed: boolean): string | undefined => {
  if (computed && key.type === 'TemplateLiteral' && Array.isArrayEmpty(key.expressions)) {
    const cooked = key.quasis[0]?.value.cooked
    return Predicate.isString(cooked) ? cooked : undefined
  }
  if (!computed || key.type === 'Literal') {
    const name = fieldName(key)
    return Predicate.isString(name) ? name : undefined
  }
  return undefined
}

const globalReferences = (source: SourceCode, name: string): Set<ESTree.Node> => {
  const { globalScope } = source.scopeManager
  const variable = globalScope?.set.get(name)
  // The scope manager leaves references unresolved when the host global is not configured.
  const references = variable && Array.isArrayEmpty(variable.defs) ? variable.references : (globalScope?.through ?? [])
  return new Set(references.filter(({ identifier }) => identifier.name === name).map(({ identifier }) => identifier))
}

const createGlobalLookup = (source: SourceCode) => {
  const globals = new Map<string, Set<ESTree.Node>>()
  return (node: ESTree.Node): boolean => {
    if (node.type !== 'Identifier') {
      return false
    }
    const references = globals.get(node.name) ?? globalReferences(source, node.name)
    globals.set(node.name, references)
    return references.has(node)
  }
}

export const noAwaitPromiseResolve: Rule = {
  create(context) {
    const isGlobal = createGlobalLookup(context.sourceCode)

    const isGlobalPromise = (node: ESTree.Expression | ESTree.Super): boolean => {
      if (node.type === 'Super') {
        return false
      }
      const target = unwrapExpression(node)
      if (target.type === 'Identifier') {
        return target.name === 'Promise' && isGlobal(target)
      }
      if (
        target.type !== 'MemberExpression' ||
        target.object.type === 'Super' ||
        staticPropertyName(target.property, target.computed) !== 'Promise'
      ) {
        return false
      }
      const receiver = unwrapExpression(target.object)
      return receiver.type === 'Identifier' && GLOBAL_RECEIVERS.has(receiver.name) && isGlobal(receiver)
    }

    const isPromiseSettlerCall = (node: ESTree.Expression): boolean => {
      const expression = unwrapExpression(node)
      if (expression.type !== 'CallExpression' || expression.callee.type === 'Super') {
        return false
      }
      const callee = unwrapExpression(expression.callee)
      if (callee.type !== 'MemberExpression') {
        return false
      }
      const method = staticPropertyName(callee.property, callee.computed)
      return Predicate.isString(method) && PROMISE_SETTLERS.has(method) && isGlobalPromise(callee.object)
    }

    return {
      AwaitExpression(node) {
        if (isPromiseSettlerCall(node.argument)) {
          context.report({ message: GUIDANCE_MESSAGE, node })
        }
      },
    }
  },
  meta: { type: 'problem' },
}
