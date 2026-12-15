# rules/force-string-empty

## What it does

Reports direct equality comparisons with the empty string literal (`=== ''`, `!== ''`, `== ''`, `!= ''`, in either operand order). Enabled as an error in both `application` and `library` presets. No options.

## Examples

### Incorrect

```ts
if (name === '') return
if (name !== '') greet(name)
```

### Correct

```ts
import { String } from 'effect'

if (String.isEmpty(name)) return
if (String.isNonEmpty(name)) greet(name)
```

## When to suppress

Effect provides `String.isEmpty()` and `String.isNonEmpty()`. Never compromise: if this usage can be removed through any design change or refactoring, large or small, remove every occurrence. Suppress with `oxlint-disable-next-line rules/force-string-empty -- <reason>` only when application-level changes cannot resolve it, such as an external library type constraint.
