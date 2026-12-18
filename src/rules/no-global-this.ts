import type { Context, ESTree, Rule, SourceCode } from '@oxlint/plugins'
import { Array, Predicate } from 'effect'

import { fieldName, unwrapExpression } from '#src/effect-method.ts'
import { buildEffectAlternativeMessage } from '#src/helpers.ts'

const OTHER_GLOBAL_RECEIVERS = new Set(['global', 'self', 'window'])
const GUIDANCE_MESSAGE = buildEffectAlternativeMessage({
  alternative:
    '`Context.Service` / `Layer` dependency injection and Effect platform/runtime modules (instead of global state or ambient host globals)',
  banned: '`globalThis` references',
})

const isGlobalThisProperty = (key: ESTree.Node, computed: boolean): boolean => {
  if (computed && key.type === 'TemplateLiteral' && Array.isArrayEmpty(key.expressions)) {
    return key.quasis[0]?.value.cooked === 'globalThis'
  }
  return (!computed || key.type === 'Literal') && fieldName(key) === 'globalThis'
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

const reportGlobalThis = (context: Context, node: ESTree.Node): void => {
  context.report({ message: GUIDANCE_MESSAGE, node })
}

export const noGlobalThis: Rule = {
  create(context) {
    const isGlobal = createGlobalLookup(context.sourceCode)
    const isOtherGlobalReceiver = (node: ESTree.Expression | null): boolean => {
      if (Predicate.isNullish(node)) {
        return false
      }
      const receiver = unwrapExpression(node)
      return receiver.type === 'Identifier' && OTHER_GLOBAL_RECEIVERS.has(receiver.name) && isGlobal(receiver)
    }

    const reportDestructuredGlobalThis = (pattern: ESTree.Node, value: ESTree.Expression | null): void => {
      if (pattern.type !== 'ObjectPattern' || !isOtherGlobalReceiver(value)) {
        return
      }
      pattern.properties.forEach((entry) => {
        if (entry.type === 'Property' && isGlobalThisProperty(entry.key, entry.computed)) {
          reportGlobalThis(context, entry.key)
        }
      })
    }

    return {
      AssignmentExpression(node) {
        reportDestructuredGlobalThis(node.left, node.right)
      },
      Identifier(node) {
        if (node.name === 'globalThis' && isGlobal(node)) {
          reportGlobalThis(context, node)
        }
      },
      MemberExpression(node) {
        if (isGlobalThisProperty(node.property, node.computed) && isOtherGlobalReceiver(node.object)) {
          reportGlobalThis(context, node)
        }
      },
      VariableDeclarator(node) {
        reportDestructuredGlobalThis(node.id, node.init)
      },
    }
  },
  meta: { type: 'problem' },
}
