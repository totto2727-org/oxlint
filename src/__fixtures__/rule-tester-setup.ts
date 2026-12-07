import { describe, it } from '@effect/vitest'
import { RuleTester } from 'oxlint/plugins-dev'

RuleTester.describe = (title, run) => {
  describe(title, run)
}
RuleTester.it = it
