import type { ESTree, Rule } from '@oxlint/plugins'
import { Array, Predicate } from 'effect'

import { fieldName, unwrapExpression } from '#src/effect-method.ts'
import { buildEffectAlternativeMessage } from '#src/helpers.ts'

const GLOBAL_RECEIVERS = new Set(['globalThis', 'global', 'self', 'window'])
const DIRNAME_IDENTIFIERS = new Set(['__dirname', '__filename'])
const IMPORT_META_PATH_PROPS = new Set(['dirname', 'filename'])
const LEADING_SEPARATOR = /^[\\/]/u
const TRAILING_SEPARATOR = /[\\/]$/u
const ADJACENT_OFFSET = 1
const LAST_COUNT = 1

const GUIDANCE_MESSAGE = buildEffectAlternativeMessage({
  alternative:
    '`Path.Path` from `effect` (`path.join`, `path.resolve`, `path.resolveWithin`, with `Path.layer` or `NodePath.layer` from `@effect/platform-node`)',
  banned:
    'string or template path concatenation with `import.meta.dirname`, `import.meta.filename`, `__dirname`, `__filename`, or `process.cwd()`',
})

type Segment = { kind: 'dynamic' } | { kind: 'pathBase' } | { kind: 'static'; value: string }

const staticPropertyName = (key: ESTree.Node, computed: boolean): string | undefined => {
  if (computed && key.type === 'TemplateLiteral' && Array.isArrayEmpty(key.expressions)) {
    const cooked = key.quasis[0]?.value.cooked
    return Predicate.isString(cooked) ? cooked : undefined
  }
  if (!computed || key.type === 'Literal') {
    const name = fieldName(key)
    return Predicate.isString(name) ? name : undefined
  }
  return undefined
}

const isProcessReceiver = (node: ESTree.Expression | ESTree.Super): boolean => {
  if (node.type === 'Super') {
    return false
  }
  const target = unwrapExpression(node)
  if (target.type === 'Identifier') {
    return target.name === 'process'
  }
  if (
    target.type !== 'MemberExpression' ||
    target.object.type === 'Super' ||
    staticPropertyName(target.property, target.computed) !== 'process'
  ) {
    return false
  }
  const receiver = unwrapExpression(target.object)
  return receiver.type === 'Identifier' && GLOBAL_RECEIVERS.has(receiver.name)
}

const isPathBaseExpression = (node: ESTree.Expression | ESTree.PrivateIdentifier): boolean => {
  if (node.type === 'PrivateIdentifier') {
    return false
  }
  const target = unwrapExpression(node)
  if (target.type === 'Identifier') {
    return DIRNAME_IDENTIFIERS.has(target.name)
  }
  if (target.type === 'MemberExpression' && target.object.type === 'MetaProperty') {
    const property = staticPropertyName(target.property, target.computed)
    return (
      target.object.meta.name === 'import' &&
      target.object.property.name === 'meta' &&
      Predicate.isString(property) &&
      IMPORT_META_PATH_PROPS.has(property)
    )
  }
  if (target.type === 'CallExpression' && Array.isArrayEmpty(target.arguments) && target.callee.type !== 'Super') {
    const callee = unwrapExpression(target.callee)
    return (
      callee.type === 'MemberExpression' &&
      staticPropertyName(callee.property, callee.computed) === 'cwd' &&
      isProcessReceiver(callee.object)
    )
  }
  return false
}

const templateSegments = (node: ESTree.TemplateLiteral): Segment[] =>
  node.quasis.flatMap((quasi, index): Segment[] => {
    const chunk: Segment = { kind: 'static', value: quasi.value.cooked ?? quasi.value.raw }
    const expression = node.expressions[index]
    if (Predicate.isNullish(expression)) {
      return [chunk]
    }
    return [chunk, { kind: isPathBaseExpression(expression) ? 'pathBase' : 'dynamic' }]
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
  return [{ kind: isPathBaseExpression(node) ? 'pathBase' : 'dynamic' }]
}

const mergeStaticSegments = (segments: Segment[]): Segment[] =>
  Array.reduce(segments, Array.empty<Segment>(), (acc, segment) => {
    const previous = acc.at(-LAST_COUNT)
    if (segment.kind === 'static' && previous?.kind === 'static') {
      return [...Array.dropRight(acc, LAST_COUNT), { kind: 'static', value: `${previous.value}${segment.value}` }]
    }
    return [...acc, segment]
  })

const hasTemplatePathConcat = (rawSegments: Segment[]): boolean => {
  const segments = mergeStaticSegments(rawSegments)
  return segments.some((segment, index) => {
    if (segment.kind !== 'pathBase') {
      return false
    }
    const previous = segments[index - ADJACENT_OFFSET]
    const next = segments[index + ADJACENT_OFFSET]
    return (
      (next?.kind === 'static' && LEADING_SEPARATOR.test(next.value)) ||
      (previous?.kind === 'static' && TRAILING_SEPARATOR.test(previous.value))
    )
  })
}

export const noTemplatePathConcat: Rule = {
  create({ report }) {
    return {
      BinaryExpression(node) {
        if (node.operator !== '+') {
          return
        }
        if (node.parent.type === 'BinaryExpression' && node.parent.operator === '+') {
          return
        }
        if (hasTemplatePathConcat(flattenConcat(node))) {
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
        if (hasTemplatePathConcat(templateSegments(node))) {
          report({ message: GUIDANCE_MESSAGE, node })
        }
      },
    }
  },
  meta: { type: 'problem' },
}
