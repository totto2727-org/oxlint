# rules/no-json-parse

## What it does

Reports calls to the global `JSON.parse(...)`, including access through `globalThis`, `global`, `self`, or `window`, computed literal property access, parentheses, and TypeScript assertions. Enabled as an error in both `application` and `library` presets. No options.

Allows locally shadowed `JSON` or global receiver bindings, `JSON.stringify(...)`, and unrelated `.parse(...)` calls.

## Examples

### Incorrect

```ts
const payload = JSON.parse(raw)
const data = globalThis.JSON.parse(raw)
```

### Correct

```ts
import { Schema } from 'effect'

const Payload = Schema.Struct({
  id: Schema.String,
})

const decodePayload = Schema.decodeUnknownEffect(Schema.fromJsonString(Payload))
```

## When to suppress

Effect provides `Schema.fromJsonString(...)` with `Schema.decodeUnknownEffect` or `Schema.decodeEffect`. Never compromise: if this usage can be removed through any design change or refactoring, large or small, remove every occurrence. Suppress with `oxlint-disable-next-line rules/no-json-parse -- <reason>` only when application-level changes cannot resolve it, such as an external library type constraint.
