import type { ESTree, Rule, Visitor } from '@oxlint/plugins'

const BANNED_UTILITY_TYPES = new Set(['Readonly', 'ReadonlyArray', 'ReadonlyMap', 'ReadonlySet'])

export const noReadonly: Rule = {
  create(context): Visitor {
    const report = (node: ESTree.Node): void => {
      context.report({
        message:
          'Do not write the TypeScript `readonly` modifier or `Readonly` utility types (`Readonly`, `ReadonlyArray`, `ReadonlyMap`, `ReadonlySet`). Derive immutable data types from Effect Schema. If an external contract requires it, disable this rule on that line and explain why.',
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
        if (node.typeName.type === 'Identifier' && BANNED_UTILITY_TYPES.has(node.typeName.name)) {
          report(node)
        }
      },
    }
  },
  meta: { type: 'problem' },
}
