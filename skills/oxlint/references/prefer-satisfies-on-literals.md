# rules/prefer-satisfies-on-literals

## What it does

Reports TypeScript `as T` assertions applied directly to object literals, array literals (including empty `[]`), primitive literals, and template literals. Enabled as an error in both `application` and `library` presets. No options.

Allows `as const` assertions and assertions on non-literal expressions.

## Examples

### Incorrect

```ts
const config = { host: 'localhost', port: 3000 } as Config
const tags = ['a', 'b'] as Tag[]
const empty = [] as Tag[]
const role = 'admin' as Role
const label = `user-${id}` as Label
```

### Correct

```ts
import { Array } from 'effect'

const config = { host: 'localhost', port: 3000 } satisfies Config
const tags: ReadonlyArray<Tag> = ['a', 'b']
const empty: ReadonlyArray<Tag> = []
const emptyFromEffect = Array.empty<Tag>()
const role = 'admin' satisfies Role
const tuple = ['a', 'b'] as const
```

## When to suppress

Use `satisfies T`, an explicit variable type annotation, or `Array.empty<T>()` for empty arrays so TypeScript validates the literal against the target type. Never compromise: if this usage can be removed through any design change or refactoring, large or small, remove every occurrence. Suppress with `oxlint-disable-next-line rules/prefer-satisfies-on-literals -- <reason>` only when application-level changes cannot resolve it, such as an external library type constraint.
