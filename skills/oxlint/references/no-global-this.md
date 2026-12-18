# rules/no-global-this

## What it does

Reports references to the global `globalThis` and Node.js `global` objects, including property access, assignment, destructuring, aliasing, access through `window` or `self` (`window.globalThis`, `self.globalThis`, `window.global`, `self.global`), `typeof globalThis` / `typeof global` type queries, and `globalThis.*` type references. Enabled as an error in both `application` and `library` presets. No options.

Allows `globalThis.String.raw` (to avoid shadowing conflicts with `import { String } from 'effect'`), locally shadowed `globalThis` or `global` bindings, unrelated object or interface properties, and browser/Worker globals such as `window.matchMedia` or `self.postMessage`. `globalThis.String`, `globalThis.String.fromCharCode`, and `global.String.raw` remain forbidden.

## Examples

### Incorrect

```ts
globalThis.setTimeout(run, 100)
const cache = global.myCache
const root = window.globalThis
type FetchFn = typeof globalThis.fetch
```

### Correct

```ts
import { Clock, Context, Effect } from 'effect'

class CacheService extends Context.Service<CacheService, { readonly get: (key: string) => Effect.Effect<string> }>()(
  'CacheService',
) {}

const program = Effect.gen(function* () {
  const now = yield* Clock.currentTimeMillis
  const cache = yield* CacheService
  return yield* cache.get(String(now))
})
```

## When to suppress

Effect provides `Context.Service` / `Layer` dependency injection and Effect platform/runtime modules (instead of global state or ambient host globals). Never compromise: if this usage can be removed through any design change or refactoring, large or small, remove every occurrence. Suppress with `oxlint-disable-next-line rules/no-global-this -- <reason>` only when application-level changes cannot resolve it, such as an external library type constraint or a host-only runtime boundary.
