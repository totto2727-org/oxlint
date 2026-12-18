# rules/no-switch

## What it does

Reports `switch` statements. Enabled as an error in both `application` and `library` presets. No options.

## Examples

### Incorrect

```ts
const label = (status: 'open' | 'closed'): string => {
  switch (status) {
    case 'open':
      return 'Open'
    case 'closed':
      return 'Closed'
  }
}
```

### Correct

```ts
import { Match } from 'effect'

const label = (status: 'open' | 'closed'): string =>
  Match.value(status).pipe(
    Match.when('open', () => 'Open'),
    Match.when('closed', () => 'Closed'),
    Match.exhaustive,
  )
```

## When to suppress

Effect provides `Match` (`Match.value`, `Match.tag`, `Match.tagsExhaustive`, `Match.literalsExhaustive`, `Match.exhaustive`). Never compromise: if this usage can be removed through any design change or refactoring, large or small, remove every occurrence. Suppress with `oxlint-disable-next-line rules/no-switch -- <reason>` only when application-level changes cannot resolve it, such as an external library type constraint.
