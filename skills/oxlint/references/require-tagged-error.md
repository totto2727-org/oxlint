# rules/require-tagged-error

## What it does

Reports constructing, calling, or subclassing native JavaScript error constructors (`Error`, `TypeError`, `RangeError`, `SyntaxError`, `ReferenceError`, `EvalError`, `URIError`, `AggregateError`, `SuppressedError`, including via `globalThis` / `window` / `self` / `global`) or untagged `Data.Error`. Enabled as an error in both `application` and `library` presets. No options.

## Examples

### Incorrect

```ts
import { Data } from 'effect'

throw new Error('Request failed')
class CustomError extends TypeError {}
class UntaggedError extends Data.Error<{ message: string }> {}
```

### Correct

```ts
import { Data, Schema } from 'effect'

class RequestFailed extends Data.TaggedError('RequestFailed')<{
  url: string
  cause: unknown
}> {}

class ValidationFailed extends Schema.TaggedErrorClass<ValidationFailed>()('ValidationFailed', {
  field: Schema.String,
}) {}
```

## When to suppress

Effect provides `Data.TaggedError` and `Schema.TaggedError`. Never compromise: if this usage can be removed through any design change or refactoring, large or small, remove every occurrence. Suppress with `oxlint-disable-next-line rules/require-tagged-error -- <reason>` only when application-level changes cannot resolve it, such as an external library type constraint.
