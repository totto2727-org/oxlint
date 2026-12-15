# rules/force-array-empty

## What it does

Reports `.length` comparisons that test whether an array is empty or non-empty (`=== 0`, `!== 0`, `> 0`, `<= 0`, `< 1`, `>= 1`, in either operand order). Enabled as an error in both `application` and `library` presets. No options.

Allows other length checks such as `items.length === 2` or `items.length > 3`.

## Examples

### Incorrect

```ts
if (items.length === 0) return []
if (items.length > 0) process(items)
if (1 <= items.length) process(items)
```

### Correct

```ts
import { Array } from 'effect'

if (Array.isArrayEmpty(items)) return []
if (Array.isReadonlyArrayNonEmpty(items)) process(items)
```

## When to suppress

Effect provides `Array.isArrayEmpty()`, `Array.isReadonlyArrayEmpty()`, `Array.isArrayNonEmpty()`, and `Array.isReadonlyArrayNonEmpty()`. Never compromise: if this usage can be removed through any design change or refactoring, large or small, remove every occurrence. Suppress with `oxlint-disable-next-line rules/force-array-empty -- <reason>` only when application-level changes cannot resolve it, such as an external library type constraint.
