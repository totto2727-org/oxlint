# rules/require-effect-vitest

Import Vitest testing APIs from `@effect/vitest` instead of `vitest` or `vite-plus/test`.

## Purpose and behavior

The rule reports static imports, re-exports, literal dynamic `import()` calls, and TypeScript `import = require(...)` statements that target `vitest` or `vite-plus/test`, including type-only imports and re-exports.
`@effect/vitest` re-exports the `vitest` root API and adds Effect-aware helpers such as `effect`, `live`, `layer`, and `prop`.
The rule allows `@effect/vitest`, `vite-plus`, and specialized subpaths that `@effect/vitest` does not re-export, such as `vitest/config`, `vite-plus/test/config`, `vitest/browser`, and `vitest/node`.

## Options

No configurable options. Enable with `"rules/require-effect-vitest": "error"`.

## Invalid example

Examples cover this rule only. They may omit imports or declarations.

```ts
import { describe, expect, test } from 'vitest'
```

```ts
import { describe, expect, test } from 'vite-plus/test'
```

## Valid example

```ts
import { describe, expect, test } from '@effect/vitest'
```

## Fixes and exceptions

No automatic fix.

Add `// oxlint-disable-next-line rules/require-effect-vitest -- reason` above the diagnostic line. Explain the exception in `reason`.

## Source and tests

[require-effect-vitest.ts](https://github.com/totto2727-org/oxlint/blob/main/src/rules/require-effect-vitest.ts) · [Tests](https://github.com/totto2727-org/oxlint/blob/main/src/rules/require-effect-vitest.test.ts)
