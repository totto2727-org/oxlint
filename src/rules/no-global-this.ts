import type { Context, ESTree, Rule, SourceCode } from '@oxlint/plugins'
import { Array, Predicate } from 'effect'

import { fieldName, unwrapExpression } from '#src/effect-method.ts'
import { buildEffectAlternativeMessage } from '#src/helpers.ts'

const BANNED_GLOBALS = new Set(['global', 'globalThis'])
const OTHER_GLOBAL_RECEIVERS = new Set(['self', 'window'])
const GUIDANCE_MESSAGE = buildEffectAlternativeMessage({
  alternative:
    '`Context.Service` / `Layer` dependency injection and Effect platform/runtime modules (instead of global state or ambient host globals)',
  banned: '`globalThis` and Node `global` references',
})

const isBannedGlobalProperty = (key: ESTree.Node, computed: boolean): boolean => {
  if (computed && key.type === 'TemplateLiteral' && Array.isArrayEmpty(key.expressions)) {
    const cooked = key.quasis[0]?.value.cooked
    return Predicate.isString(cooked) && BANNED_GLOBALS.has(cooked)
  }
  if (!computed || key.type === 'Literal') {
    const name = fieldName(key)
    return Predicate.isString(name) && BANNED_GLOBALS.has(name)
  }
  return false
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

const isAllowedGlobalThisStringRaw = (node: ESTree.Node): boolean => {
  if (node.type !== 'Identifier' || node.name !== 'globalThis' || !('parent' in node)) {
    return false
  }
  const stringAccess = node.parent
  if (
    stringAccess.type !== 'MemberExpression' ||
    stringAccess.computed ||
    stringAccess.object !== node ||
    stringAccess.property.type !== 'Identifier' ||
    stringAccess.property.name !== 'String'
  ) {
    return false
  }
  const rawAccess = stringAccess.parent
  return (
    rawAccess.type === 'MemberExpression' &&
    !rawAccess.computed &&
    rawAccess.object === stringAccess &&
    rawAccess.property.type === 'Identifier' &&
    rawAccess.property.name === 'raw'
  )
}

const reportBannedGlobal = (context: Context, node: ESTree.Node): void => {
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

    const reportDestructuredGlobal = (pattern: ESTree.Node, value: ESTree.Expression | null): void => {
      if (pattern.type !== 'ObjectPattern' || !isOtherGlobalReceiver(value)) {
        return
      }
      pattern.properties.forEach((entry) => {
        if (entry.type === 'Property' && isBannedGlobalProperty(entry.key, entry.computed)) {
          reportBannedGlobal(context, entry.key)
        }
      })
    }

    return {
      AssignmentExpression(node) {
        reportDestructuredGlobal(node.left, node.right)
      },
      Identifier(node) {
        if (BANNED_GLOBALS.has(node.name) && isGlobal(node) && !isAllowedGlobalThisStringRaw(node)) {
          reportBannedGlobal(context, node)
        }
      },
      MemberExpression(node) {
        if (isBannedGlobalProperty(node.property, node.computed) && isOtherGlobalReceiver(node.object)) {
          reportBannedGlobal(context, node)
        }
      },
      VariableDeclarator(node) {
        reportDestructuredGlobal(node.id, node.init)
      },
    }
  },
  meta: { type: 'problem' },
}
