# rules/no-fetch

## What it does

Reports runtime calls to `fetch()`, `globalThis.fetch()`, `window.fetch()`, `self.fetch()`, and `global.fetch()`, as well as TypeScript `typeof` queries against those globals (`typeof fetch`, `typeof globalThis.fetch`, etc.). Enabled as an error in both `application` and `library` presets. No options.

Allows method calls on other objects (`client.fetch(...)`) and `typeof` queries against locally shadowed bindings.

## Examples

### Incorrect

```ts
const res = await fetch('https://example.com')
const res2 = await globalThis.fetch('https://example.com')
type FetchFn = typeof globalThis.fetch
```

### Correct

```ts
import { Context, Effect } from 'effect'
import { FetchHttpClient, HttpClient } from 'effect/http'

const load = Effect.gen(function* () {
  const client = yield* HttpClient.HttpClient
  return yield* client.get('https://example.com')
})

type FetchService = Context.Service.Shape<typeof FetchHttpClient.Fetch>
```

## When to suppress

Effect provides `HttpClient` (with `FetchHttpClient`) and `Context.Service.Shape<typeof FetchHttpClient.Fetch>`. Never compromise: if this usage can be removed through any design change or refactoring, large or small, remove every occurrence. Suppress with `oxlint-disable-next-line rules/no-fetch -- <reason>` only when application-level changes cannot resolve it, such as an external library type constraint.
