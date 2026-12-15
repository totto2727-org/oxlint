# rules/no-raw-crypto

## What it does

Reports runtime references to the global Web `crypto` object (including `globalThis`, `global`, `self`, `window`, and destructuring) as well as static imports, dynamic imports, `require()`, and re-exports of `node:crypto` or `crypto`. Enabled as an error in both `application` and `library` presets. No options.

Allows locally shadowed `crypto` bindings and type-only imports/references.

## Examples

### Incorrect

```ts
import { createHash, randomUUID } from 'node:crypto'

const id = crypto.randomUUID()
const digest = await globalThis.crypto.subtle.digest('SHA-256', bytes)
const hash = createHash('sha256').update(bytes).digest('hex')
```

### Correct

```ts
import { Effect } from 'effect'
import { Digest, SecureRandom } from 'effect/crypto'

const hashAndId = (bytes: Uint8Array) =>
  Effect.gen(function* () {
    const digest = yield* Digest.Digest
    const random = yield* SecureRandom.SecureRandom
    const hash = yield* digest.digest(Digest.sha256, bytes)
    const token = yield* random.nextBytes(16)
    return { hash, token }
  })
```

## When to suppress

Effect provides `effect/crypto` (`Digest.Digest` with `Digest.layerWebCrypto`, `SecureRandom.SecureRandom` with `SecureRandom.layerWebCrypto`). Never compromise: if this usage can be removed through any design change or refactoring, large or small, remove every occurrence. Suppress with `oxlint-disable-next-line rules/no-raw-crypto -- <reason>` only when application-level changes cannot resolve it, such as an external library type constraint.
