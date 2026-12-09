import type { Definition, ESTree, Scope, SourceCode, Variable } from '@oxlint/plugins'
import { Array, Predicate } from 'effect'

export const fieldName = (node: ESTree.Node): unknown => {
  if (node.type === 'Identifier') {
    return node.name
  }
  return node.type === 'Literal' ? node.value : undefined
}

export const findBinding = (scope: Scope | null, name: string): Variable | undefined =>
  Predicate.isNullish(scope) ? undefined : (scope.set.get(name) ?? findBinding(scope.upper, name))

export const unwrapExpression = (node: ESTree.Expression): ESTree.Expression => {
  if (
    node.type === 'ChainExpression' ||
    node.type === 'ParenthesizedExpression' ||
    node.type === 'TSAsExpression' ||
    node.type === 'TSInstantiationExpression' ||
    node.type === 'TSNonNullExpression' ||
    node.type === 'TSSatisfiesExpression' ||
    node.type === 'TSTypeAssertion'
  ) {
    return unwrapExpression(node.expression)
  }
  return node
}

type OperationBinding =
  | { kind: 'entry'; path: string }
  | { kind: 'module'; operations: ReadonlySet<string> }
  | { kind: 'operation' }

const staticMember = (node: ESTree.Node, computed: boolean): unknown => {
  if (node.type === 'TemplateLiteral' && Array.isArrayEmpty(node.expressions)) {
    return node.quasis[0]?.value.cooked
  }
  return computed && node.type !== 'Literal' ? undefined : fieldName(node)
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

export interface EffectOperationMatcher {
  entries: ReadonlySet<string>
  moduleOperations: ReadonlyMap<string, ReadonlySet<string>>
}

interface MemberSelector {
  importBinding: (definition: Definition) => OperationBinding | undefined
  selectMember: (binding: OperationBinding | undefined, member: unknown) => OperationBinding | undefined
}

const createMemberSelector = ({ entries, moduleOperations }: EffectOperationMatcher): MemberSelector => {
  const moduleBinding = (path: string): OperationBinding | undefined => {
    const operations = moduleOperations.get(path)
    return Predicate.isNullish(operations) ? undefined : { kind: 'module', operations }
  }

  const selectMember = (binding: OperationBinding | undefined, member: unknown): OperationBinding | undefined => {
    if (!Predicate.isString(member)) {
      return undefined
    }
    if (binding?.kind === 'entry') {
      return moduleBinding(`${binding.path}/${member}`)
    }
    return binding?.kind === 'module' && binding.operations.has(member) ? { kind: 'operation' } : undefined
  }

  const importBinding = ({ node, parent }: Definition): OperationBinding | undefined => {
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

  return { importBinding, selectMember }
}

export const createEffectOperationResolver = (
  source: SourceCode,
  matcher: EffectOperationMatcher,
): ((node: ESTree.Expression | null) => boolean) => {
  const { importBinding, selectMember } = createMemberSelector(matcher)
  const cache = new Map<Variable, OperationBinding | undefined>()

  const resolve = (node: ESTree.Expression | null): OperationBinding | undefined => {
    const expression = Predicate.isNullish(node) ? undefined : unwrapExpression(node)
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
      const [definition] = variable.defs
      if (Predicate.isNotNullish(definition)) {
        const { name, node: definitionNode, parent } = definition
        const resolved =
          definitionNode.type === 'VariableDeclarator' &&
          parent?.type === 'VariableDeclaration' &&
          parent.kind === 'const'
            ? (() => {
                const members = aliasMembers(name, definitionNode.id)
                return Predicate.isNullish(members)
                  ? undefined
                  : Array.reduce(members, resolve(definitionNode.init), selectMember)
              })()
            : importBinding(definition)
        cache.set(variable, resolved)
      }
    }
    return cache.get(variable)
  }

  return (node) => resolve(node)?.kind === 'operation'
}

export const isEffectMethod = (
  source: SourceCode,
  callee: ESTree.Expression,
  { module, name }: { module: string; name: string },
): boolean => {
  const receiver = callee.type === 'MemberExpression' ? callee.object : callee
  if (receiver.type !== 'Identifier') {
    return false
  }
  const variable = findBinding(source.getScope(receiver), receiver.name)
  return (variable?.defs ?? []).some(({ node, parent }) => {
    if (parent?.type !== 'ImportDeclaration' || parent.importKind === 'type') {
      return false
    }
    const path = parent.source.value
    if (callee.type === 'Identifier') {
      return path === `effect/${module}` && node.type === 'ImportSpecifier' && fieldName(node.imported) === name
    }
    return (
      callee.type === 'MemberExpression' &&
      (!callee.computed || callee.property.type === 'Literal') &&
      fieldName(callee.property) === name &&
      ((path === `effect/${module}` && node.type === 'ImportNamespaceSpecifier') ||
        (path === 'effect' && node.type === 'ImportSpecifier' && fieldName(node.imported) === module))
    )
  })
}
