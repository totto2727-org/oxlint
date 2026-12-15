# rules/no-import-from-barrel-package

## What it does

Reports named value imports and namespace imports from relative `index` barrel files (including directory imports resolving to an `index` file). Type-only imports are allowed. Options: `checkRelativeIndexImports`, `checkPatterns`.

## Examples

### Incorrect

```ts
import { parse } from './index.ts'
import * as utils from './utils'
```

### Correct

```ts
import type { ParseResult } from './index.ts'
import { parse } from './parse.ts'
```

Do not guess private package subpaths; Effect package roots are allowed under the shared preset unless matched by `checkPatterns`.

[Implementation](https://github.com/totto2727-org/oxlint/blob/main/src/upstream/effect/no-import-from-barrel-package.ts) · [Acceptance cases](https://github.com/totto2727-org/oxlint/blob/main/src/upstream/effect/rules.test.ts)
