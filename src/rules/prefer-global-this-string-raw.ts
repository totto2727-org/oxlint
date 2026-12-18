import type { ESTree, Rule, SourceCode } from '@oxlint/plugins'
import { Array } from 'effect'

import { fieldName, unwrapExpression } from '#src/effect-method.ts'
import { EFFECT_ALTERNATIVE_POLICY } from '#src/helpers.ts'

const GUIDANCE_MESSAGE = `Use \`globalThis.String.raw\` instead of bare \`String.raw\` to avoid name conflicts with \`import { String } from 'effect'\`. ${EFFECT_ALTERNATIVE_POLICY}`

const isRawProperty = (key: ESTree.Node, computed: boolean): boolean => {
  if (computed && key.type === 'TemplateLiteral' && Array.isArrayEmpty(key.expressions)) {
    return key.quasis[0]?.value.cooked === 'raw'
  }
  return (!computed || key.type === 'Literal') && fieldName(key) === 'raw'
}

const globalReferences = (source: SourceCode, name: string): Set<ESTree.Node> => {
  const { globalScope } = source.scopeManager
  const variable = globalScope?.set.get(name)
  // The scope manager leaves references unresolved when the host global is not configured.
  const references = variable && Array.isArrayEmpty(variable.defs) ? variable.references : (globalScope?.through ?? [])
  return new Set(references.filter(({ identifier }) => identifier.name === name).map(({ identifier }) => identifier))
}

const createGlobalLookup = (source: SourceCode) => {
  const globals = new Map<string, Set<ESTree.Node>>()
  return (node: ESTree.Node): boolean => {
    if (node.type !== 'Identifier') {
      return false
    }
    const references = globals.get(node.name) ?? globalReferences(source, node.name)
    globals.set(node.name, references)
    return references.has(node)
  }
}

export const preferGlobalThisStringRaw: Rule = {
  create(context) {
    const isGlobal = createGlobalLookup(context.sourceCode)

    return {
      MemberExpression(node) {
        if (node.object.type === 'Super' || !isRawProperty(node.property, node.computed)) {
          return
        }
        const receiver = unwrapExpression(node.object)
        if (receiver.type === 'Identifier' && receiver.name === 'String' && isGlobal(receiver)) {
          context.report({ message: GUIDANCE_MESSAGE, node })
        }
      },
    }
  },
  meta: { type: 'suggestion' },
}
