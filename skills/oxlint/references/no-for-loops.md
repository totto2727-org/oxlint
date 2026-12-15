# rules/no-for-loops

## What it does

Reports `for`, `for...of`, `for await...of`, and `for...in` loop statements. Enabled as an error in both `application` and `library` presets. No options.

## Examples

### Incorrect

```ts
for (let i = 0; i < items.length; i++) {
  process(items[i])
}
for (const item of items) {
  process(item)
}
for (const key in record) {
  visit(key)
}
for await (const chunk of stream) {
  handle(chunk)
}
```

### Correct

```ts
import { Array, Effect, Record, Stream } from 'effect'

const mapped = Array.map(items, transform)
const effectful = Effect.forEach(items, processEffect)
const entries = Record.toEntries(record)
const consumed = Stream.runForEach(stream, handleEffect)
```

## When to suppress

Effect provides `Array` / `Iterable` combinators, `Record` helpers, `Effect.forEach`, and `Stream.runForEach`. Never compromise: if this usage can be removed through any design change or refactoring, large or small, remove every occurrence. Suppress with `oxlint-disable-next-line rules/no-for-loops -- <reason>` only when application-level changes cannot resolve it, such as an external library type constraint.
