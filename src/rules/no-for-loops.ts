import type { Rule } from '@oxlint/plugins'

import { buildEffectAlternativeMessage } from '#src/helpers.ts'

const FOR_IN_MESSAGE = buildEffectAlternativeMessage({
  alternative: '`Record` helpers (or `Object.keys` / `Object.entries` with `Array` combinators)',
  banned: '`for...in`',
})
const FOR_AWAIT_OF_MESSAGE = buildEffectAlternativeMessage({
  alternative: '`Stream.runForEach` for asynchronous iteration',
  banned: '`for await...of`',
})
const FOR_OF_MESSAGE = buildEffectAlternativeMessage({
  alternative: '`Array` / `Iterable` combinators or `Effect.forEach`',
  banned: '`for...of`',
})
const FOR_STATEMENT_MESSAGE = buildEffectAlternativeMessage({
  alternative: '`Array` combinators or `Effect.forEach`',
  banned: 'a classic `for` loop',
})

export const noForLoops: Rule = {
  create({ report }) {
    return {
      ForInStatement(node) {
        report({ message: FOR_IN_MESSAGE, node })
      },
      ForOfStatement(node) {
        report({ message: node.await ? FOR_AWAIT_OF_MESSAGE : FOR_OF_MESSAGE, node })
      },
      ForStatement(node) {
        report({ message: FOR_STATEMENT_MESSAGE, node })
      },
    }
  },
  meta: { type: 'suggestion' },
}
