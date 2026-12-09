import type { Rule } from '@oxlint/plugins'

import { createEffectOperationResolver, unwrapExpression } from '#src/effect-method.ts'

const entries = new Set(['effect'])

const moduleOperations: ReadonlyMap<string, ReadonlySet<string>> = new Map([
  ['effect/Layer', new Set(['merge', 'mergeAll'])],
])

const guidance =
  'Avoid `Layer.merge` and `Layer.mergeAll`. Chain `Layer.provideMerge` one layer at a time at the top-level composition root to supply dependencies explicitly. If merging layers is genuinely required, add a reasoned `oxlint-disable-next-line rules/no-layer-merge -- <reason>`.'

export const noLayerMerge: Rule = {
  create(context) {
    const isLayerMerge = createEffectOperationResolver(context.sourceCode, { entries, moduleOperations })
    return {
      CallExpression({ callee }) {
        const invocation = unwrapExpression(callee)
        if (isLayerMerge(invocation)) {
          const node = invocation.type === 'MemberExpression' ? invocation.property : invocation
          context.report({ message: guidance, node })
        }
      },
    }
  },
  meta: { type: 'problem' },
}
