# rules/no-template-path-concat

## What it does

Reports template literal and `+` string concatenations that join `/` or `\` path separators onto `import.meta.dirname`, `import.meta.filename`, `__dirname`, `__filename`, or `process.cwd()`. Enabled as an error in both `application` and `library` presets. No options.

Allows log messages that interpolate these values without adjacent path separators, tagged template literals, and `Path.Path` operations.

## Examples

### Incorrect

```ts
const pluginPath = `${import.meta.dirname}/plugin.js`
const fixturePath = `${__dirname}/fixtures/data.json`
const configPath = process.cwd() + '/config/app.json'
```

### Correct

```ts
import { Effect, Path } from 'effect'

const resolvePlugin = Effect.gen(function* () {
  const path = yield* Path.Path
  return path.join(import.meta.dirname, 'plugin.js')
})
```

Provide `Path.layer` from `effect` or `NodePath.layer` from `@effect/platform-node` at the composition root.

## When to suppress

Effect provides `Path.Path` from `effect` (`path.join`, `path.resolve`, `path.resolveWithin`, with `Path.layer` or `NodePath.layer` from `@effect/platform-node`). Never compromise: if this usage can be removed through any design change or refactoring, large or small, remove every occurrence. Suppress with `oxlint-disable-next-line rules/no-template-path-concat -- <reason>` only when application-level changes cannot resolve it, such as a synchronous configuration boundary that cannot run an Effect.
