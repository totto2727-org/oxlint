# rules/force-iterable-empty

## What it does

Reports `Iterable.size(xs)` comparisons that test whether an iterable is empty or non-empty (`=== 0`, `!== 0`, `> 0`, `<= 0`, `< 1`, `>= 1`, in either operand order). Enabled as an error in both `application` and `library` presets. No options.

Allows other size comparisons such as `Iterable.size(xs) === 2`.

## Examples

### Incorrect

```ts
import { Iterable } from 'effect'

if (Iterable.size(items) === 0) return
if (Iterable.size(items) > 0) consume(items)
```

### Correct

```ts
import { Iterable } from 'effect'

if (Iterable.isEmpty(items)) return
if (!Iterable.isEmpty(items)) consume(items)
```

## When to suppress

Effect provides `Iterable.isEmpty()`. Never compromise: if this usage can be removed through any design change or refactoring, large or small, remove every occurrence. Suppress with `oxlint-disable-next-line rules/force-iterable-empty -- <reason>` only when application-level changes cannot resolve it, such as an external library type constraint.
