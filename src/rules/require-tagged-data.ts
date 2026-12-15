import type { ESTree, Rule, Visitor } from '@oxlint/plugins'

import { buildEffectAlternativeMessage } from '#src/helpers.ts'
import { isTagKey } from '#src/tag-key.ts'

const TAGGED_DATA_MESSAGE = buildEffectAlternativeMessage({
  alternative:
    '`Data.TaggedClass`, `Data.taggedEnum`, `Schema.TaggedClass`, `Schema.TaggedStruct`, or the tagged error APIs',
  banned: 'handwritten `_tag` definitions',
})

export const requireTaggedData: Rule = {
  create(context): Visitor {
    const check = (key: ESTree.Node, computed: boolean): void => {
      if (isTagKey(key, computed)) {
        context.report({
          message: TAGGED_DATA_MESSAGE,
          node: key,
        })
      }
    }
    const checkMember = (node: ESTree.Node): void => {
      if ('key' in node && 'computed' in node) {
        check(node.key, node.computed)
      }
    }
    return {
      AccessorProperty: checkMember,
      MethodDefinition: checkMember,
      Property(node) {
        if (node.parent.type === 'ObjectExpression') {
          checkMember(node)
        }
      },
      PropertyDefinition: checkMember,
      TSAbstractAccessorProperty: checkMember,
      TSAbstractMethodDefinition: checkMember,
      TSAbstractPropertyDefinition: checkMember,
      TSMethodSignature: checkMember,
      TSParameterProperty({ parameter }) {
        check(parameter.type === 'AssignmentPattern' ? parameter.left : parameter, false)
      },
      TSPropertySignature: checkMember,
    }
  },
  meta: { type: 'problem' },
}
