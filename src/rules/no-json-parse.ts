import type { ESTree, Rule, SourceCode } from '@oxlint/plugins'
import { Array, Predicate } from 'effect'

import { fieldName, unwrapExpression } from '#src/effect-method.ts'
import { buildEffectAlternativeMessage } from '#src/helpers.ts'

const GLOBAL_RECEIVERS = new Set(['globalThis', 'global', 'self', 'window'])
const GUIDANCE_MESSAGE = buildEffectAlternativeMessage({
  alternative: '`Schema.fromJsonString(...)` with `Schema.decodeUnknownEffect` or `Schema.decodeEffect`',
  banned: 'global `JSON.parse(...)`',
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

export const noJsonParse: Rule = {
  create(context) {
    const isGlobal = createGlobalLookup(context.sourceCode)

    const isGlobalJson = (node: ESTree.Expression | ESTree.Super): boolean => {
      if (node.type === 'Super') {
        return false
      }
      const target = unwrapExpression(node)
      if (target.type === 'Identifier') {
        return target.name === 'JSON' && isGlobal(target)
      }
      if (
        target.type !== 'MemberExpression' ||
        target.object.type === 'Super' ||
        staticPropertyName(target.property, target.computed) !== 'JSON'
      ) {
        return false
      }
      const receiver = unwrapExpression(target.object)
      return receiver.type === 'Identifier' && GLOBAL_RECEIVERS.has(receiver.name) && isGlobal(receiver)
    }

    return {
      CallExpression(node) {
        if (node.callee.type === 'Super') {
          return
        }
        const callee = unwrapExpression(node.callee)
        if (
          callee.type === 'MemberExpression' &&
          staticPropertyName(callee.property, callee.computed) === 'parse' &&
          isGlobalJson(callee.object)
        ) {
          context.report({ message: GUIDANCE_MESSAGE, node })
        }
      },
    }
  },
  meta: { type: 'problem' },
}
