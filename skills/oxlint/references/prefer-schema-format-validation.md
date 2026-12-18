# rules/prefer-schema-format-validation

## What it does

Reports `if` statements that call an inline regex literal's `.test(...)` and reject the input by throwing, returning `Effect.fail(...)`, or returning `yield*` of a newly constructed failure or `Effect.fail(...)`. Enabled as an error in both `application` and `library` presets. No options.

Allows ordinary regex classification that does not reject input.

## Examples

### Incorrect

```ts
const validateSlug = (input: string) => {
  if (!/^[a-z0-9-]+$/u.test(input)) {
    return Effect.fail(new InvalidSlug())
  }
  return Effect.succeed(input)
}
```

### Correct

```ts
import { Schema } from 'effect'

const Slug = Schema.String.pipe(Schema.pattern(/^[a-z0-9-]+$/u), Schema.minLength(1), Schema.maxLength(64))

const decodeSlug = Schema.decodeUnknownEffect(Slug)
```

## When to suppress

Effect provides named `Schema` definitions (with length or range constraints). Never compromise: if this usage can be removed through any design change or refactoring, large or small, remove every occurrence. Suppress with `oxlint-disable-next-line rules/prefer-schema-format-validation -- <reason>` only when application-level changes cannot resolve it, such as an external library type constraint.
