import type { Context, Rule } from '@oxlint/plugins'
import { Array, Option, Predicate } from 'effect'

import { buildEffectAlternativeMessage, getImportSource, hasProperty, isReportable } from '#src/helpers.ts'

const NODE_PROTOCOL = 'node:'
const NODE_IMPORT_GUIDANCE_MESSAGE = buildEffectAlternativeMessage({
  alternative: 'Platform APIs (`effect` / `@effect/platform-node`)',
  banned: 'Node.js built-in imports (`node:*`)',
})

export const getNodeBuiltinSpecifier = (source: string): string | undefined => {
  if (!source.startsWith(NODE_PROTOCOL)) {
    return undefined
  }
  return source.slice(NODE_PROTOCOL.length)
}

const getStringArrayProperty = (value: unknown, key: string): string[] => {
  if (!Predicate.isObject(value) || !hasProperty(value, key) || !Array.isArray(value[key])) {
    return []
  }
  return value[key].filter(Predicate.isString)
}

const getContextOptions = (context: Context): unknown[] => {
  if (!Predicate.isObject(context) || !hasProperty(context, 'options')) {
    return []
  }
  const { options } = context
  return Array.isArray(options) ? options : []
}

export const getAllowedNodeBuiltins = (context: Context): ReadonlySet<string> => {
  const options = getContextOptions(context)
  const first = Option.getOrUndefined(Array.head(options))
  if (Array.isArray(first)) {
    return new Set(first.filter((value) => Predicate.isString(value)))
  }
  return new Set([...getStringArrayProperty(first, 'allow'), ...getStringArrayProperty(first, 'allowed')])
}

const reportNodeImport = (node: unknown, context: Context): void => {
  const source = getImportSource(node)
  if (Predicate.isNullish(source) || !isReportable(node)) {
    return
  }
  const builtin = getNodeBuiltinSpecifier(source)
  if (Predicate.isNullish(builtin) || getAllowedNodeBuiltins(context).has(builtin)) {
    return
  }
  context.report({ message: NODE_IMPORT_GUIDANCE_MESSAGE, node })
}

export const noNodeImports: Rule = {
  create(context: Context) {
    return {
      ExportAllDeclaration(node: unknown) {
        reportNodeImport(node, context)
      },
      ExportNamedDeclaration(node: unknown) {
        reportNodeImport(node, context)
      },
      ImportDeclaration(node: unknown) {
        reportNodeImport(node, context)
      },
    }
  },
  meta: {
    schema: [
      {
        anyOf: [
          { items: { type: 'string' }, type: 'array' },
          {
            additionalProperties: false,
            properties: {
              allow: { items: { type: 'string' }, type: 'array' },
              allowed: { items: { type: 'string' }, type: 'array' },
            },
            type: 'object',
          },
        ],
      },
    ],
    type: 'problem',
  },
}
