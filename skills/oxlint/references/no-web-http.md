# rules/no-web-http

## What it does

Reports runtime references to the Web standard `Request`, `Response`, and `Headers` globals, including constructor calls (`new Request`, `new Response`, `new Headers`), static factories (`Response.json`, `Response.redirect`, `Response.error`), `instanceof` checks, destructuring, aliasing, and access through `globalThis`, `global`, `self`, or `window`. Both the application and library presets enable the rule as an error. It has no options.

Local bindings that shadow `Request`, `Response`, `Headers` (such as `import { Headers } from 'effect/http'`), unrelated object properties, and type-only references (`fetch(request: Request): Promise<Response>`, `globalThis.Headers`, `typeof Response`) are allowed.

## How to fix

Use Effect HTTP abstractions from `effect/http` (`HttpServerRequest`, `HttpServerResponse`, `HttpClientRequest`, `HttpClientResponse`, `Headers`, `FetchHttpClient`) instead of constructing or inspecting Web standard HTTP primitives directly.

```ts
import { Headers, HttpClientRequest, HttpServerResponse } from 'effect/http'

const request = HttpClientRequest.get('https://example.com').pipe(
  HttpClientRequest.setHeaders(Headers.fromInput({ accept: 'application/json' })),
)

const response = HttpServerResponse.text('ok', { status: 200 })
```

## When to suppress

Suppress only at an external runtime contract boundary that strictly requires a Web `Request`, `Response`, or `Headers` instance (for example adapting `FetchHttpClient.Fetch` to Cloudflare Gateway `next(request: Request): Promise<Response>`). Put a reasoned `oxlint-disable-next-line rules/no-web-http -- <reason>` immediately above the reference. Do not disable this rule for an entire file or directory.
