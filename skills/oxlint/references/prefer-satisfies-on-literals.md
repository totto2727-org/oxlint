# rules/prefer-satisfies-on-literals

## What it does

Reports TypeScript `as T` assertions applied directly to object literals, non-empty array literals, primitive literals, and template literals. Enabled as an error in both `application` and `library` presets. No options.

Allows `as const` assertions, empty array assertions (`[] as T`), and assertions on non-literal expressions.

## Examples

### Incorrect

```ts
const config = { host: 'localhost', port: 3000 } as Config
const tags = ['a', 'b'] as Tag[]
const role = 'admin' as Role
const label = `user-${id}` as Label
```

### Correct

```ts
const config = { host: 'localhost', port: 3000 } satisfies Config
const tags: Tag[] = ['a', 'b']
const role = 'admin' satisfies Role
const tuple = ['a', 'b'] as const
const empty = [] as Tag[]
```

## When to suppress

Use `satisfies T` or an explicit variable type annotation so TypeScript validates the literal against the target type. Never compromise: if this usage can be removed through any design change or refactoring, large or small, remove every occurrence. Suppress with `oxlint-disable-next-line rules/prefer-satisfies-on-literals -- <reason>` only when application-level changes cannot resolve it, such as an external library type constraint.
