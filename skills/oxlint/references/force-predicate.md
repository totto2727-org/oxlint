# rules/force-predicate

## What it does

Reports direct equality comparisons against `null` or `undefined` and `typeof x === '...'` checks (`string`, `number`, `boolean`, `bigint`, `symbol`, `function`, `object`, `undefined`). Enabled as an error in both `application` and `library` presets. No options.

## Examples

### Incorrect

```ts
if (value === null) return
if (value !== undefined) use(value)
if (typeof input === 'string') parse(input)
```

### Correct

```ts
import { Predicate } from 'effect'

if (Predicate.isNullish(value)) return
if (Predicate.isNotNullish(value)) use(value)
if (Predicate.isString(input)) parse(input)
```

## When to suppress

Effect provides `Predicate` type guards (`Predicate.isNullish`, `Predicate.isString`, `Predicate.isNumber`, `Predicate.isObject`, etc.). Never compromise: if this usage can be removed through any design change or refactoring, large or small, remove every occurrence. Suppress with `oxlint-disable-next-line rules/force-predicate -- <reason>` only when application-level changes cannot resolve it, such as an external library type constraint.
