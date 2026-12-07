import type { Context, ESTree, Rule } from '@oxlint/plugins'
import { Array, Predicate } from 'effect'

const DISALLOWED_VITEST_MODULES = new Set(['vitest', 'vite-plus/test'])

export const isDisallowedVitestImport = (source: string): boolean => DISALLOWED_VITEST_MODULES.has(source)

const getStaticSpecifier = (source: ESTree.Node | null | undefined): string | undefined => {
  if (source?.type === 'Literal' && Predicate.isString(source.value)) {
    return source.value
  }
  if (source?.type === 'TemplateLiteral' && Array.isArrayEmpty(source.expressions)) {
    return source.quasis[0]?.value.cooked ?? undefined
  }
  return undefined
}

const reportIfDisallowed = (context: Context, node: ESTree.Node, source: ESTree.Node | null | undefined): void => {
  const specifier = getStaticSpecifier(source)
  if (Predicate.isString(specifier) && isDisallowedVitestImport(specifier)) {
    context.report({
      message: `Use \`@effect/vitest\` instead of \`${specifier}\`.`,
      node,
    })
  }
}

export const requireEffectVitest: Rule = {
  create(context) {
    return {
      ExportAllDeclaration(node) {
        reportIfDisallowed(context, node, node.source)
      },
      ExportNamedDeclaration(node) {
        reportIfDisallowed(context, node, node.source)
      },
      ImportDeclaration(node) {
        reportIfDisallowed(context, node, node.source)
      },
      ImportExpression(node) {
        reportIfDisallowed(context, node, node.source)
      },
      TSImportEqualsDeclaration(node) {
        if (node.moduleReference.type === 'TSExternalModuleReference') {
          reportIfDisallowed(context, node, node.moduleReference.expression)
        }
      },
    }
  },
  meta: {
    type: 'problem',
  },
}
