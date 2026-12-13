# rules/no-reflect

## What it does

Reports references to the global `Reflect` object, including property and method access (`Reflect.get`, `Reflect.set`, `Reflect.apply`, `Reflect.has`, `Reflect.deleteProperty`, `Reflect.construct`, `Reflect.ownKeys`, computed access), destructuring, aliasing, and access through `globalThis`, `global`, `self`, or `window`. Both the application and library presets enable the rule as an error. It has no options.

Local bindings that shadow `Reflect` or a global receiver, unrelated object properties named `Reflect`, and type-only references (`typeof Reflect`, `typeof globalThis.Reflect`, interface or type members) are allowed.

## How to fix

Do not use `Reflect.*` to bypass TypeScript type checks or `object` indexing constraints. Define explicit types, decode dynamic inputs with Effect `Schema`, model key-value maps with `Record`, or type platform bindings with helpers such as `Cloudflare.InferEnv`.

```ts
import { Schema } from 'effect'

const Payload = Schema.Struct({
  value: Schema.String,
})

const decodePayload = Schema.decodeUnknownEffect(Payload)
```

## When to suppress

Suppress only when low-level reflection is genuinely unavoidable, such as forwarding inside a `Proxy` trap. Put a reasoned `oxlint-disable-next-line rules/no-reflect -- <reason>` immediately above the `Reflect` reference. Do not disable this rule for an entire file or directory.
