# rules/no-web-http

## What it does

Reports runtime references to the Web standard `Request`, `Response`, and `Headers` globals, including constructors, static factories (`Response.json`, `Response.redirect`, `Response.error`), `instanceof` checks, destructuring, aliasing, and access through `globalThis`, `global`, `self`, or `window`. Enabled as an error in both `application` and `library` presets. No options.

Allows locally shadowed bindings (such as `import { Headers } from 'effect/http'`), unrelated object properties, and type-only references (`fetch(request: Request): Promise<Response>`, `globalThis.Headers`, `typeof Response`).

## Examples

### Incorrect

```ts
const req = new Request('https://example.com', {
  headers: new Headers({ accept: 'application/json' }),
})
const res = Response.json({ ok: true })
const isRes = value instanceof globalThis.Response
```

### Correct

```ts
import { Headers, HttpClientRequest, HttpServerResponse } from 'effect/http'

const req = HttpClientRequest.get('https://example.com').pipe(
  HttpClientRequest.setHeaders(Headers.fromInput({ accept: 'application/json' })),
)
const res = HttpServerResponse.jsonUnsafe({ ok: true })
```

## When to suppress

Effect provides `effect/http` (`HttpServerRequest`, `HttpServerResponse`, `HttpClientRequest`, `HttpClientResponse`, `Headers`, `FetchHttpClient`). Never compromise: if this usage can be removed through any design change or refactoring, large or small, remove every occurrence. Suppress with `oxlint-disable-next-line rules/no-web-http -- <reason>` only when application-level changes cannot resolve it, such as an external library or runtime contract requiring Web `Request` / `Response` / `Headers`.
