import type { Context, ESTree, Rule, SourceCode } from '@oxlint/plugins'
import { Array, Predicate } from 'effect'

import { fieldName, unwrapExpression } from '#src/effect-method.ts'

const GLOBAL_RECEIVERS = new Set(['globalThis', 'global', 'self', 'window'])
const TYPE_REFERENCE_PARENTS = new Set([
  'TSClassImplements',
  'TSInterfaceHeritage',
  'TSMethodSignature',
  'TSPropertySignature',
  'TSQualifiedName',
  'TSTypeQuery',
  'TSTypeReference',
])
const GUIDANCE_MESSAGE =
  'Avoid `Reflect` APIs to bypass TypeScript type checks or object indexing constraints. Use explicit types, Effect `Schema`, `Record`, or `Cloudflare.InferEnv` instead. If low-level reflection (such as a `Proxy` trap) is genuinely required, add a reasoned `oxlint-disable-next-line rules/no-reflect -- <reason>`.'

const isReflectProperty = (key: ESTree.Node, computed: boolean): boolean => {
  if (computed && key.type === 'TemplateLiteral' && Array.isArrayEmpty(key.expressions)) {
    return key.quasis[0]?.value.cooked === 'Reflect'
  }
  return (!computed || key.type === 'Literal') && fieldName(key) === 'Reflect'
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

const isTypeReference = (parent: ESTree.Node): boolean =>
  TYPE_REFERENCE_PARENTS.has(parent.type) ||
  (parent.type === 'ExportSpecifier' &&
    (parent.exportKind === 'type' ||
      (parent.parent.type === 'ExportNamedDeclaration' && parent.parent.exportKind === 'type')))

const reportReflect = (context: Context, node: ESTree.Node): void => {
  context.report({ message: GUIDANCE_MESSAGE, node })
}

export const noReflect: Rule = {
  create(context) {
    const isGlobal = createGlobalLookup(context.sourceCode)
    const isGlobalReceiver = (node: ESTree.Expression | null): boolean => {
      if (Predicate.isNullish(node)) {
        return false
      }
      const receiver = unwrapExpression(node)
      return receiver.type === 'Identifier' && GLOBAL_RECEIVERS.has(receiver.name) && isGlobal(receiver)
    }

    const reportDestructuredReflect = (pattern: ESTree.Node, value: ESTree.Expression | null): void => {
      if (pattern.type !== 'ObjectPattern' || !isGlobalReceiver(value)) {
        return
      }
      const property = pattern.properties.find(
        (entry) => entry.type === 'Property' && isReflectProperty(entry.key, entry.computed),
      )
      if (property?.type === 'Property') {
        reportReflect(context, property.key)
      }
    }

    return {
      AssignmentExpression(node) {
        reportDestructuredReflect(node.left, node.right)
      },
      Identifier(node) {
        if (node.name === 'Reflect' && !isTypeReference(node.parent) && isGlobal(node)) {
          reportReflect(context, node)
        }
      },
      MemberExpression(node) {
        if (
          isReflectProperty(node.property, node.computed) &&
          !isTypeReference(node.parent) &&
          isGlobalReceiver(node.object)
        ) {
          reportReflect(context, node)
        }
      },
      VariableDeclarator(node) {
        reportDestructuredReflect(node.id, node.init)
      },
    }
  },
  meta: { type: 'problem' },
}
