import type { ESTree, Rule, Visitor } from '@oxlint/plugins'
import { Predicate } from 'effect'

const BANNED_UTILITY_TYPES = new Set([
  'NonEmptyReadonlyArray',
  'Readonly',
  'ReadonlyArray',
  'ReadonlyMap',
  'ReadonlyRecord',
  'ReadonlySet',
])

const getTypeReferenceName = (typeName: ESTree.TSTypeReference['typeName']): string | undefined => {
  if (typeName.type === 'Identifier') {
    return typeName.name
  }
  return typeName.type === 'TSQualifiedName' ? typeName.right.name : undefined
}

export const noReadonly: Rule = {
  create(context): Visitor {
    const report = (node: ESTree.Node): void => {
      context.report({
        message:
          'Do not write the TypeScript `readonly` modifier or `Readonly` utility types (`Readonly`, `ReadonlyArray`, `NonEmptyReadonlyArray`, `ReadonlyRecord`, `ReadonlyMap`, `ReadonlySet`). Derive immutable data types from Effect Schema. If an external contract requires it, disable this rule on that line and explain why.',
        node,
      })
    }

    const checkModifier = (node: ESTree.Node): void => {
      if ('readonly' in node && (node.readonly === true || node.readonly === '+' || node.readonly === '-')) {
        report(node)
      }
    }

    return {
      PropertyDefinition: checkModifier,
      TSAbstractPropertyDefinition: checkModifier,
      TSIndexSignature: checkModifier,
      TSMappedType: checkModifier,
      TSParameterProperty: checkModifier,
      TSPropertySignature: checkModifier,
      TSTypeOperator(node) {
        if (node.operator === 'readonly') {
          report(node)
        }
      },
      TSTypeReference(node) {
        const name = getTypeReferenceName(node.typeName)
        if (Predicate.isNotNullish(name) && BANNED_UTILITY_TYPES.has(name)) {
          report(node)
        }
      },
    }
  },
  meta: { type: 'problem' },
}
