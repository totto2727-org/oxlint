import type { ESTree, Rule } from '@oxlint/plugins'
import { Predicate } from 'effect'

const RUNTIME_METHODS: ReadonlySet<string> = new Set([
  'runCallback',
  'runFork',
  'runMain',
  'runPromise',
  'runPromiseExit',
  'runSync',
])

const NESTED_BOUNDARIES: ReadonlySet<string> = new Set([
  'ArrowFunctionExpression',
  'FunctionDeclaration',
  'FunctionExpression',
  'MethodDefinition',
  'PropertyDefinition',
  'StaticBlock',
])

const isNestedBoundary = (node: unknown): boolean =>
  Predicate.hasProperty(node, 'type') && Predicate.isString(node.type) && NESTED_BOUNDARIES.has(node.type)

export const getRuntimeMethod = (node: unknown): string | undefined => {
  if (
    Predicate.isObject(node) &&
    node['type'] === 'MemberExpression' &&
    node['computed'] !== true &&
    Predicate.isObject(node['property']) &&
    node['property']['type'] === 'Identifier' &&
    Predicate.isString(node['property']['name']) &&
    RUNTIME_METHODS.has(node['property']['name'])
  ) {
    return node['property']['name']
  }
  return undefined
}

export const noEffectRuntimeRun: Rule = {
  create(context) {
    return {
      CallExpression(node: ESTree.CallExpression) {
        if (Predicate.isNullish(getRuntimeMethod(node.callee))) {
          return
        }
        if (!context.sourceCode.getAncestors(node).some((ancestor) => isNestedBoundary(ancestor))) {
          return
        }
        context.report({
          message:
            'Run Effect runtimes only at workflow boundaries. Move runtime execution to the top-level entrypoint, or disable this rule with a reason for genuinely independent workflows (for example a client-side useEffect).',
          node,
        })
      },
    }
  },
  meta: {
    type: 'problem',
  },
}
