# rules/prefer-is-nullish

## What it does

Reports `Predicate.isNull`, `Predicate.isNotNull`, `Predicate.isUndefined`, and `Predicate.isNotUndefined`. Enabled as an error in both `application` and `library` presets. No options.

## Examples

### Incorrect

```ts
import { Predicate } from 'effect'

if (Predicate.isNull(value)) return
if (Predicate.isNotUndefined(value)) use(value)
```

### Correct

```ts
import { Predicate } from 'effect'

if (Predicate.isNullish(value)) return
if (Predicate.isNotNullish(value)) use(value)
```

## When to suppress

Effect provides `Predicate.isNullish` and `Predicate.isNotNullish` to treat `null` and `undefined` uniformly. Never compromise: if this usage can be removed through any design change or refactoring, large or small, remove every occurrence. Suppress with `oxlint-disable-next-line rules/prefer-is-nullish -- <reason>` only when application-level changes cannot resolve it, such as an external library type constraint that distinguishes `null` from `undefined`.
