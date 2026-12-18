# rules/no-manual-url-assembly

## What it does

Reports template literals with interpolations and string `+` concatenations that assemble `http://` or `https://` URLs or query parameters (`?key=...`, `&key=...`). Enabled as an error in both `application` and `library` presets. No options.

Allows static constant URLs, tagged template literals, and ordinary prose that is not assembling a URL or query string.

## Examples

### Incorrect

```ts
const endpoint = `https://api.example.com/users/${id}`
const searchUrl = `${baseUrl}/search?q=${query}&page=${page}`
const legacy = 'https://api.example.com/items?id=' + id
```

### Correct

```ts
import { HttpClientRequest, Url, UrlParams } from 'effect/http'

const request = HttpClientRequest.get('https://api.example.com/search').pipe(
  HttpClientRequest.setUrlParams({ q: query, page: String(page) }),
)

const searchUrl = Url.make(
  'https://api.example.com/search',
  UrlParams.fromInput({ q: query, page: String(page) }),
  undefined,
)

const parsed = Url.fromString('/users', 'https://api.example.com')
```

## When to suppress

Effect provides `Url`, `UrlParams`, and `HttpClientRequest` from `effect/http` (or structured `new URL` / `URLSearchParams`). Never compromise: if this usage can be removed through any design change or refactoring, large or small, remove every occurrence. Suppress with `oxlint-disable-next-line rules/no-manual-url-assembly -- <reason>` only when application-level changes cannot resolve it, such as an external library type constraint.
