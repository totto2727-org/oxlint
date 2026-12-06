import type { Definition, ESTree, Rule, SourceCode, Variable } from '@oxlint/plugins'
import { Array, Predicate, String } from 'effect'

import { fieldName, findBinding } from '#src/effect-method.ts'

const environmentOperations = [
  'provide',
  'provideContext',
  'provideService',
  'provideServiceEffect',
  'updateContext',
  'updateService',
]

const moduleOperations: ReadonlyMap<string, ReadonlySet<string>> = new Map([
  [
    'effect/Effect',
    new Set([
      ...environmentOperations,
      'setContext',
      'updateServiceScoped',
      'runForkWith',
      'runCallbackWith',
      'runPromiseWith',
      'runPromiseExitWith',
      'runSyncWith',
      'runSyncExitWith',
    ]),
  ],
  ['effect/Layer', new Set(['provide', 'provideMerge', 'updateService'])],
  ['effect/Stream', new Set(environmentOperations)],
  ['effect/Channel', new Set(environmentOperations)],
  ['effect/Sink', new Set(['provideContext', 'provideService'])],
  ['effect/Scope', new Set(['provide', 'use'])],
  ['effect/cli/Command', new Set(['provide', 'provideSync', 'provideEffect'])],
  ['effect/http/HttpRouter', new Set(['provideRequest'])],
  ['effect/workflow/Workflow', new Set(['provideScope'])],
])

const entries = new Set(['effect', 'effect/cli', 'effect/http', 'effect/workflow'])

const ruleId = 'rules/no-effect-provide'
const nextLineOffset = 1

const guidance =
  'Leave service requirements in leaf code and move dependency provision upstream. True composition roots and test harnesses legitimately provide dependencies, but each call there needs its own reasoned `oxlint-disable-next-line rules/no-effect-provide -- <reason>`.'

type Binding =
  | { kind: 'entry'; path: string }
  | { kind: 'module'; operations: ReadonlySet<string> }
  | { kind: 'supply' }

const moduleBinding = (path: string): Binding | undefined => {
  const operations = moduleOperations.get(path)
  return Predicate.isNullish(operations) ? undefined : { kind: 'module', operations }
}

const selectMember = (binding: Binding | undefined, member: unknown): Binding | undefined => {
  if (!Predicate.isString(member)) {
    return undefined
  }
  if (binding?.kind === 'entry') {
    return moduleBinding(`${binding.path}/${member}`)
  }
  return binding?.kind === 'module' && binding.operations.has(member) ? { kind: 'supply' } : undefined
}

const staticMember = (node: ESTree.Node, computed: boolean): unknown => {
  if (node.type === 'TemplateLiteral' && Array.isArrayEmpty(node.expressions)) {
    return node.quasis[0]?.value.cooked
  }
  return computed && node.type !== 'Literal' ? undefined : fieldName(node)
}

const importBinding = ({ node, parent }: Definition): Binding | undefined => {
  if (parent?.type !== 'ImportDeclaration' || parent.importKind === 'type') {
    return undefined
  }
  const path = parent.source.value
  const namespace = entries.has(path) ? { kind: 'entry' as const, path } : moduleBinding(path)
  if (node.type === 'ImportNamespaceSpecifier') {
    return namespace
  }
  return node.type === 'ImportSpecifier' && node.importKind !== 'type'
    ? selectMember(namespace, fieldName(node.imported))
    : undefined
}

const aliasMembers = (binding: ESTree.Node, root: ESTree.Node): string[] | undefined => {
  if (binding === root) {
    return []
  }
  const property = 'parent' in binding ? binding.parent : undefined
  if (property?.type === 'AssignmentPattern' && property.left === binding) {
    return aliasMembers(property, root)
  }
  if (property?.type !== 'Property' || property.value !== binding || property.parent.type !== 'ObjectPattern') {
    return undefined
  }
  const key = staticMember(property.key, property.computed)
  const ancestors = aliasMembers(property.parent, root)
  return Predicate.isString(key) && Predicate.isNotNullish(ancestors) ? [...ancestors, key] : undefined
}

const unwrap = (node: ESTree.Expression): ESTree.Expression => {
  if (
    node.type === 'ChainExpression' ||
    node.type === 'ParenthesizedExpression' ||
    node.type === 'TSAsExpression' ||
    node.type === 'TSInstantiationExpression' ||
    node.type === 'TSNonNullExpression' ||
    node.type === 'TSSatisfiesExpression' ||
    node.type === 'TSTypeAssertion'
  ) {
    return unwrap(node.expression)
  }
  return node
}

type ResolveBinding = (node: ESTree.Expression | null) => Binding | undefined

const resolveDefinition = (definition: Definition | undefined, resolve: ResolveBinding): Binding | undefined => {
  if (Predicate.isNullish(definition)) {
    return undefined
  }
  const { name, node, parent } = definition
  if (node.type !== 'VariableDeclarator' || parent?.type !== 'VariableDeclaration' || parent.kind !== 'const') {
    return importBinding(definition)
  }
  const members = aliasMembers(name, node.id)
  return Predicate.isNullish(members) ? undefined : Array.reduce(members, resolve(node.init), selectMember)
}

const createBindingResolver = (source: SourceCode): ResolveBinding => {
  const cache = new Map<Variable, Binding | undefined>()

  const resolve = (node: ESTree.Expression | null): Binding | undefined => {
    const expression = Predicate.isNullish(node) ? undefined : unwrap(node)
    if (expression?.type === 'MemberExpression') {
      return selectMember(resolve(expression.object), staticMember(expression.property, expression.computed))
    }
    if (expression?.type !== 'Identifier') {
      return undefined
    }
    const variable = findBinding(source.getScope(expression), expression.name)
    if (Predicate.isNullish(variable)) {
      return undefined
    }
    if (!cache.has(variable)) {
      cache.set(variable, undefined)
      cache.set(variable, resolveDefinition(variable.defs[0], resolve))
    }
    return cache.get(variable)
  }

  return resolve
}

export const noEffectProvide: Rule = {
  create(context) {
    const { sourceCode } = context
    const resolve = createBindingResolver(sourceCode)
    const callsByLine = new Map<number, 'single' | 'multiple'>()
    return {
      CallExpression({ callee }) {
        const invocation = unwrap(callee)
        if (resolve(invocation)?.kind === 'supply') {
          const node = invocation.type === 'MemberExpression' ? invocation.property : invocation
          const { line } = sourceCode.getLoc(node).start
          callsByLine.set(line, callsByLine.has(line) ? 'multiple' : 'single')
          context.report({ message: guidance, node })
        }
      },
      'Program:exit'() {
        if (!callsByLine.values().some((count) => count === 'multiple')) {
          return
        }
        Array.forEach(sourceCode.getDisableDirectives().directives, ({ node, type, value }) => {
          if (
            type === 'disable-next-line' &&
            callsByLine.get(node.loc.end.line + nextLineOffset) === 'multiple' &&
            (String.isEmpty(value) || value.split(/[\s,]+/u).includes(ruleId))
          ) {
            context.report({
              message: 'Put each provision call on its own line with its own reasoned suppression.',
              node,
            })
          }
        })
      },
    }
  },
  meta: { type: 'problem' },
}
