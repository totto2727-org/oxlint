# rules/no-js-date

## What it does

Reports `new Date()` and `Date.now`, `Date.parse`, and `Date.UTC` member access (including uncalled references). Enabled as an error in both `application` and `library` presets. No options.

Allows the `Date` identifier alone and `Date.prototype`.

## Examples

### Incorrect

```ts
const now = new Date()
const epochMs = Date.now()
const parsed = Date.parse('2026-01-01T00:00:00Z')
const utc = Date.UTC(2026, 0, 1)
```

### Correct

```ts
import { DateTime, Duration, Effect } from 'effect'

const renderDate = Effect.gen(function* () {
  const now = yield* DateTime.now
  const later = DateTime.addDuration(now, Duration.minutes(5))
  return DateTime.formatIso(later)
})

const parsed = DateTime.make('2026-01-01T00:00:00Z')
```

## When to suppress

Effect provides `DateTime` / `Duration`. Never compromise: if this usage can be removed through any design change or refactoring, large or small, remove every occurrence. Suppress with `oxlint-disable-next-line rules/no-js-date -- <reason>` only when application-level changes cannot resolve it, such as an external library type constraint.
