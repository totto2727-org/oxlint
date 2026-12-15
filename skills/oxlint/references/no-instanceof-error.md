# rules/no-instanceof-error

## What it does

Reports `value instanceof Error` checks. Enabled as an error in both `application` and `library` presets. No options.

## Examples

### Incorrect

```ts
const getMessage = (cause: unknown): string => (cause instanceof Error ? cause.message : String(cause))
```

### Correct

```ts
import { Data, Effect } from 'effect'

class RequestFailed extends Data.TaggedError('RequestFailed')<{
  cause: unknown
}> {}

const run = Effect.tryPromise({
  try: () => callExternal(),
  catch: (cause) => new RequestFailed({ cause }),
})
```

## When to suppress

Effect provides tagged errors (`Data.TaggedError` / `Schema.TaggedError`), `Cause`, and `Predicate.isError`. Never compromise: if this usage can be removed through any design change or refactoring, large or small, remove every occurrence. Suppress with `oxlint-disable-next-line rules/no-instanceof-error -- <reason>` only when application-level changes cannot resolve it, such as an external library type constraint.
