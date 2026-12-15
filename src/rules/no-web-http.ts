import type { Context, ESTree, Rule, SourceCode } from '@oxlint/plugins'
import { Array, Predicate } from 'effect'

import { fieldName, unwrapExpression } from '#src/effect-method.ts'

const GLOBAL_RECEIVERS = new Set(['globalThis', 'global', 'self', 'window'])
const WEB_HTTP_GLOBALS = new Set(['Request', 'Response', 'Headers'])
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
  'Avoid Web standard `Request`, `Response`, and `Headers` at runtime. Use Effect HTTP (`effect/http`: `HttpServerRequest`, `HttpServerResponse`, `HttpClientRequest`, `HttpClientResponse`, `Headers`, `FetchHttpClient`) instead. If an external runtime boundary (such as Cloudflare Gateway `next(Request)`) requires a Web primitive, add a reasoned `oxlint-disable-next-line rules/no-web-http -- <reason>`.'

const isWebHttpProperty = (key: ESTree.Node, computed: boolean): boolean => {
  if (computed && key.type === 'TemplateLiteral' && Array.isArrayEmpty(key.expressions)) {
    const cooked = key.quasis[0]?.value.cooked
    return Predicate.isString(cooked) && WEB_HTTP_GLOBALS.has(cooked)
  }
  if (!computed || key.type === 'Literal') {
    const name = fieldName(key)
    return Predicate.isString(name) && WEB_HTTP_GLOBALS.has(name)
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

const isTypeReference = (parent: ESTree.Node): boolean =>
  TYPE_REFERENCE_PARENTS.has(parent.type) ||
  (parent.type === 'ExportSpecifier' &&
    (parent.exportKind === 'type' ||
      (parent.parent.type === 'ExportNamedDeclaration' && parent.parent.exportKind === 'type')))

const reportWebHttp = (context: Context, node: ESTree.Node): void => {
  context.report({ message: GUIDANCE_MESSAGE, node })
}

export const noWebHttp: Rule = {
  create(context) {
    const isGlobal = createGlobalLookup(context.sourceCode)
    const isGlobalReceiver = (node: ESTree.Expression | null): boolean => {
      if (Predicate.isNullish(node)) {
        return false
      }
      const receiver = unwrapExpression(node)
      return receiver.type === 'Identifier' && GLOBAL_RECEIVERS.has(receiver.name) && isGlobal(receiver)
    }

    const reportDestructuredWebHttp = (pattern: ESTree.Node, value: ESTree.Expression | null): void => {
      if (pattern.type !== 'ObjectPattern' || !isGlobalReceiver(value)) {
        return
      }
      pattern.properties.forEach((entry) => {
        if (entry.type === 'Property' && isWebHttpProperty(entry.key, entry.computed)) {
          reportWebHttp(context, entry.key)
        }
      })
    }

    return {
      AssignmentExpression(node) {
        reportDestructuredWebHttp(node.left, node.right)
      },
      Identifier(node) {
        if (WEB_HTTP_GLOBALS.has(node.name) && !isTypeReference(node.parent) && isGlobal(node)) {
          reportWebHttp(context, node)
        }
      },
      MemberExpression(node) {
        if (
          isWebHttpProperty(node.property, node.computed) &&
          !isTypeReference(node.parent) &&
          isGlobalReceiver(node.object)
        ) {
          reportWebHttp(context, node)
        }
      },
      VariableDeclarator(node) {
        reportDestructuredWebHttp(node.id, node.init)
      },
    }
  },
  meta: { type: 'problem' },
}
