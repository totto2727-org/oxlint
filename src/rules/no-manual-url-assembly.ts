import type { ESTree, Rule } from '@oxlint/plugins'
import { Array, Predicate } from 'effect'

import { buildEffectAlternativeMessage } from '#src/helpers.ts'

const HTTP_URL_PREFIX = /^https?:\/\/\S*$/iu
const QUERY_PARAM_SUFFIX = /(?:^|\S)[?&][^=\s&#?]+=$/u
const NEXT_OFFSET = 1
const LAST_COUNT = 1

const GUIDANCE_MESSAGE = buildEffectAlternativeMessage({
  alternative:
    '`HttpApi` / `HttpApiClient` from `effect/http-api` (for REST endpoints with dynamic path parameters) and `Url`, `UrlParams`, and `HttpClientRequest` from `effect/http` (or structured `new URL` / `URLSearchParams`)',
  banned: 'manual URL or query-string assembly via template literals or string concatenation',
})

type Segment = { kind: 'dynamic' } | { kind: 'static'; value: string }

const templateSegments = (node: ESTree.TemplateLiteral): Segment[] =>
  node.quasis.flatMap((quasi, index): Segment[] => {
    const chunk: Segment = { kind: 'static', value: quasi.value.cooked ?? quasi.value.raw }
    return index < node.expressions.length ? [chunk, { kind: 'dynamic' }] : [chunk]
  })

const flattenConcat = (node: ESTree.Expression | ESTree.PrivateIdentifier): Segment[] => {
  if (node.type === 'BinaryExpression' && node.operator === '+') {
    return [...flattenConcat(node.left), ...flattenConcat(node.right)]
  }
  if (node.type === 'Literal' && Predicate.isString(node.value)) {
    return [{ kind: 'static', value: node.value }]
  }
  if (node.type === 'TemplateLiteral') {
    return templateSegments(node)
  }
  return [{ kind: 'dynamic' }]
}

const mergeStaticSegments = (segments: Segment[]): Segment[] =>
  Array.reduce(segments, Array.empty<Segment>(), (acc, segment) => {
    const previous = acc.at(-LAST_COUNT)
    if (segment.kind === 'static' && previous?.kind === 'static') {
      return [...Array.dropRight(acc, LAST_COUNT), { kind: 'static', value: `${previous.value}${segment.value}` }]
    }
    return [...acc, segment]
  })

const hasManualUrlAssembly = (rawSegments: Segment[]): boolean => {
  const segments = mergeStaticSegments(rawSegments)
  if (!segments.some((segment) => segment.kind === 'dynamic')) {
    return false
  }
  const [first] = segments
  if (first?.kind === 'static' && HTTP_URL_PREFIX.test(first.value)) {
    return true
  }
  return segments.some((segment, index) => {
    const next = segments[index + NEXT_OFFSET]
    return segment.kind === 'static' && next?.kind === 'dynamic' && QUERY_PARAM_SUFFIX.test(segment.value)
  })
}

export const noManualUrlAssembly: Rule = {
  create({ report }) {
    return {
      BinaryExpression(node) {
        if (node.operator !== '+') {
          return
        }
        if (node.parent.type === 'BinaryExpression' && node.parent.operator === '+') {
          return
        }
        if (hasManualUrlAssembly(flattenConcat(node))) {
          report({ message: GUIDANCE_MESSAGE, node })
        }
      },
      TemplateLiteral(node) {
        if (Array.isArrayEmpty(node.expressions)) {
          return
        }
        if (node.parent.type === 'TaggedTemplateExpression' && node.parent.quasi === node) {
          return
        }
        if (node.parent.type === 'BinaryExpression' && node.parent.operator === '+') {
          return
        }
        if (hasManualUrlAssembly(templateSegments(node))) {
          report({ message: GUIDANCE_MESSAGE, node })
        }
      },
    }
  },
  meta: { type: 'problem' },
}
