import type { Context, ESTree, Rule, Scope } from '@oxlint/plugins'
import { Array, Predicate } from 'effect'

import { hasProperty, isReportable } from '#src/helpers.ts'

const FETCH_GLOBALS: ReadonlySet<string> = new Set(['global', 'globalThis', 'self', 'window'])
const FETCH_GUIDANCE_MESSAGE =
  'Use Effect `HttpClient` (provide the `FetchHttpClient` layer) instead of the global `fetch`. Bypass only at external-library anti-corruption layers with a documented disable reason.'
const FETCH_TYPE_QUERY_MESSAGE =
  'Avoid `typeof fetch` and `typeof globalThis.fetch` type queries. Use Effect `Context.Service.Shape<typeof FetchHttpClient.Fetch>` or `HttpClient.HttpClient` instead. Bypass only at external-library anti-corruption layers with a documented disable reason.'

export const isFetchIdentifier = (node: unknown): boolean =>
  Predicate.isObject(node) && node['type'] === 'Identifier' && hasProperty(node, 'name') && node['name'] === 'fetch'

export const isFetchOnGlobal = (node: unknown): boolean => {
  if (!Predicate.isObject(node) || node['type'] !== 'MemberExpression' || node['computed'] === true) {
    return false
  }
  if (!isFetchIdentifier(node['property'])) {
    return false
  }
  if (!Predicate.isObject(node['object']) || node['object']['type'] !== 'Identifier') {
    return false
  }
  return (
    hasProperty(node['object'], 'name') &&
    Predicate.isString(node['object']['name']) &&
    FETCH_GLOBALS.has(node['object']['name'])
  )
}

const hasLocalBinding = (scope: Scope | null, name: string): boolean => {
  if (Predicate.isNullish(scope)) {
    return false
  }
  const variable = scope.set.get(name)
  if (Predicate.isNotNullish(variable) && !Array.isArrayEmpty(variable.defs)) {
    return true
  }
  return hasLocalBinding(scope.upper, name)
}

const getTypeQueryGlobalName = (exprName: ESTree.TSTypeQuery['exprName']): string | undefined => {
  if (exprName.type === 'Identifier' && exprName.name === 'fetch') {
    return 'fetch'
  }
  if (
    exprName.type === 'TSQualifiedName' &&
    exprName.left.type === 'Identifier' &&
    FETCH_GLOBALS.has(exprName.left.name) &&
    exprName.right.name === 'fetch'
  ) {
    return exprName.left.name
  }
  return undefined
}

export const noFetch: Rule = {
  create(context: Context) {
    return {
      CallExpression(node: unknown) {
        if (!isReportable(node) || !Predicate.isObject(node) || !hasProperty(node, 'callee')) {
          return
        }
        const { callee } = node
        if (isFetchIdentifier(callee) || isFetchOnGlobal(callee)) {
          context.report({
            message: FETCH_GUIDANCE_MESSAGE,
            node,
          })
        }
      },
      TSTypeQuery(node) {
        const targetName = getTypeQueryGlobalName(node.exprName)
        if (Predicate.isNullish(targetName)) {
          return
        }
        const scope = context.sourceCode.getScope(node)
        if (!hasLocalBinding(scope, targetName)) {
          context.report({
            message: FETCH_TYPE_QUERY_MESSAGE,
            node,
          })
        }
      },
    }
  },
  meta: {
    type: 'problem',
  },
}
