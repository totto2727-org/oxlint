# rules/no-reflect

## What it does

Reports runtime references to the global `Reflect` object (`Reflect.get`, `Reflect.set`, `Reflect.apply`, `Reflect.has`, `Reflect.deleteProperty`, `Reflect.construct`, `Reflect.ownKeys`, computed access, destructuring, aliasing, and access through `globalThis`, `global`, `self`, or `window`). Enabled as an error in both `application` and `library` presets. No options.

Allows locally shadowed `Reflect` or global receivers, unrelated properties named `Reflect`, and type-only references (`typeof Reflect`, `typeof globalThis.Reflect`).

## Examples

### Incorrect

```ts
const value = Reflect.get(input, 'value')
Reflect.set(target, 'status', 'ready')
const hasKey = globalThis.Reflect.has(input, 'id')
```

### Correct

```ts
import { Option, Record, Schema } from 'effect'

const Payload = Schema.Struct({
  id: Schema.String,
  value: Schema.String,
})

const decodePayload = Schema.decodeUnknownEffect(Payload)
const lookup = (map: Record<string, string>, key: string): Option.Option<string> => Record.get(map, key)
```

## When to suppress

Effect provides `Schema`, `Record`, and explicit types (or `Cloudflare.InferEnv`). Never compromise: if this usage can be removed through any design change or refactoring, large or small, remove every occurrence. Suppress with `oxlint-disable-next-line rules/no-reflect -- <reason>` only when application-level changes cannot resolve it, such as an external library type constraint or a `Proxy` trap.
