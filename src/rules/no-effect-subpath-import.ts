import type { Rule } from '@oxlint/plugins'
import { Predicate } from 'effect'

import { getImportSource, isReportable } from '#src/helpers.ts'

const EFFECT_ECOSYSTEM_RE = /^@?effect(?:\/|$)/u

const PACKAGE_ENTRY_RE = /^(?<entry>effect|@effect\/[^/]+)(?:\/|$)/u
const CATEGORY_ENTRY_RE = /^(?<entry>effect\/(?:unstable\/|(?!unstable\/))[^A-Z/][^/]*)(?:\/|$)/u
const UI_CATEGORY_ENTRY_RE = /^(?<entry>effect\/ui\/(?:html(?:\/testing)?|kit|testing))(?:\/|$)/u

const STANDALONE_ENTRIES: ReadonlySet<string> = new Set([
  // Effect documents this side-effect entry for enabling Schema JIT globally.
  'effect/schema/SchemaJITCompiler/enable',
  // These documented integrations keep HTTP and Vite dependencies out of the browser category.
  'effect/ui/html/HtmlServerHttp',
  'effect/ui/html/HtmlServerVite',
  'effect/ui/html/MarkdownVite',
])

const findEntry = (source: string): string | undefined =>
  UI_CATEGORY_ENTRY_RE.exec(source)?.groups?.['entry'] ??
  CATEGORY_ENTRY_RE.exec(source)?.groups?.['entry'] ??
  PACKAGE_ENTRY_RE.exec(source)?.groups?.['entry']

export const isAllowedEffectImport = (source: string): boolean =>
  STANDALONE_ENTRIES.has(source) || findEntry(source) === source

export const noEffectSubpathImport: Rule = {
  create(context) {
    return {
      ImportDeclaration(node: unknown) {
        if (!isReportable(node)) {
          return
        }
        const source = getImportSource(node)
        if (!Predicate.isString(source) || !EFFECT_ECOSYSTEM_RE.test(source) || isAllowedEffectImport(source)) {
          return
        }
        context.report({
          message: `Import from \`${findEntry(source) ?? 'a public Effect package entry'}\` instead of \`${source}\`.`,
          node,
        })
      },
    }
  },
  meta: {
    type: 'problem',
  },
}
