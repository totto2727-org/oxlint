# rules/no-node-imports

## What it does

Reports `import` and `export ... from` declarations targeting Node.js built-in modules (`node:*`). Enabled as an error in both `application` and `library` presets. Options: `string[]` or `{ allow?: string[], allowed?: string[] }` (empty in the shared preset).

## Examples

### Incorrect

```ts
import { readFile } from 'node:fs/promises'
import path from 'node:path'
```

### Correct

```ts
import { Effect, FileSystem, Path } from 'effect'

const readConfig = Effect.gen(function* () {
  const fs = yield* FileSystem.FileSystem
  const path = yield* Path.Path
  return yield* fs.readFileString(path.join('config', 'app.json'))
})
```

## When to suppress

Effect provides Platform APIs (`effect` / `@effect/platform-node`). Never compromise: if this usage can be removed through any design change or refactoring, large or small, remove every occurrence. Suppress with `oxlint-disable-next-line rules/no-node-imports -- <reason>` only when application-level changes cannot resolve it, such as an external library type constraint or a host-only CLI boundary.
