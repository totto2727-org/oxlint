# rules/no-await-promise-resolve

## What it does

Reports `await Promise.resolve(...)` and `await Promise.reject(...)` expressions, including access through `globalThis`, `global`, `self`, or `window`, computed literal property access, parentheses, optional chaining, and TypeScript assertions. Enabled as an error in both `application` and `library` presets. No options.

Allows locally shadowed `Promise` or global receivers, other `Promise` methods (`Promise.all`, `Promise.race`, `Promise.allSettled`, `Promise.any`), normal `await` expressions, and non-awaited `Promise.resolve(...)` / `Promise.reject(...)`.

## Examples

### Incorrect

```ts
// Dummy await to silence require-await
const compute = async (value: number) => {
  await Promise.resolve()
  return value + 1
}

const fail = async () => {
  await globalThis.Promise.reject(new Error('invalid'))
}
```

### Correct

```ts
import { Data, Effect } from 'effect'

class InvalidInput extends Data.TaggedError('InvalidInput')<{}> {}

// Remove unnecessary async for synchronous logic
const compute = (value: number): number => value + 1

// Use Effect for effectful success/failure
const succeed = (value: number) => Effect.succeed(value + 1)
const fail = () => Effect.fail(new InvalidInput())
```

## When to suppress

Effect provides `Effect.succeed` / `Effect.fail` (and synchronous functions without `async`). Never compromise: if this usage can be removed through any design change or refactoring, large or small, remove every occurrence. Suppress with `oxlint-disable-next-line rules/no-await-promise-resolve -- <reason>` only when application-level changes cannot resolve it, such as an external library type constraint.
