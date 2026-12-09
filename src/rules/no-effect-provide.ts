import type { Rule } from '@oxlint/plugins'
import { Array, String } from 'effect'

import { createEffectOperationResolver, unwrapExpression } from '#src/effect-method.ts'

const environmentOperations = [
  'provide',
  'provideContext',
  'provideService',
  'provideServiceEffect',
  'updateContext',
  'updateService',
]

const moduleOperations: ReadonlyMap<string, ReadonlySet<string>> = new Map([
  [
    'effect/Effect',
    new Set([
      ...environmentOperations,
      'setContext',
      'updateServiceScoped',
      'runForkWith',
      'runCallbackWith',
      'runPromiseWith',
      'runPromiseExitWith',
      'runSyncWith',
      'runSyncExitWith',
    ]),
  ],
  ['effect/Layer', new Set(['provide', 'provideMerge', 'updateService'])],
  ['effect/Stream', new Set(environmentOperations)],
  ['effect/Channel', new Set(environmentOperations)],
  ['effect/Sink', new Set(['provideContext', 'provideService'])],
  ['effect/Scope', new Set(['provide', 'use'])],
  ['effect/cli/Command', new Set(['provide', 'provideSync', 'provideEffect'])],
  ['effect/http/HttpRouter', new Set(['provideRequest'])],
  ['effect/workflow/Workflow', new Set(['provideScope'])],
])

const entries = new Set(['effect', 'effect/cli', 'effect/http', 'effect/workflow'])

const ruleId = 'rules/no-effect-provide'
const nextLineOffset = 1

const guidance =
  'Leave service requirements in leaf code and move dependency provision upstream. True composition roots and test harnesses legitimately provide dependencies, but each call there needs its own reasoned `oxlint-disable-next-line rules/no-effect-provide -- <reason>`.'

export const noEffectProvide: Rule = {
  create(context) {
    const { sourceCode } = context
    const isSupplyOperation = createEffectOperationResolver(sourceCode, { entries, moduleOperations })
    const callsByLine = new Map<number, 'single' | 'multiple'>()
    return {
      CallExpression({ callee }) {
        const invocation = unwrapExpression(callee)
        if (isSupplyOperation(invocation)) {
          const node = invocation.type === 'MemberExpression' ? invocation.property : invocation
          const { line } = sourceCode.getLoc(node).start
          callsByLine.set(line, callsByLine.has(line) ? 'multiple' : 'single')
          context.report({ message: guidance, node })
        }
      },
      'Program:exit'() {
        if (!callsByLine.values().some((count) => count === 'multiple')) {
          return
        }
        Array.forEach(sourceCode.getDisableDirectives().directives, ({ node, type, value }) => {
          if (
            type === 'disable-next-line' &&
            callsByLine.get(node.loc.end.line + nextLineOffset) === 'multiple' &&
            (String.isEmpty(value) || value.split(/[\s,]+/u).includes(ruleId))
          ) {
            context.report({
              message: 'Put each provision call on its own line with its own reasoned suppression.',
              node,
            })
          }
        })
      },
    }
  },
  meta: { type: 'problem' },
}
