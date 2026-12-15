# rules/require-disable-next-line

## What it does

Requires `oxlint-disable-next-line` immediately above each suppressed line instead of file-wide, block, or same-line `oxlint-disable` directives. Pair with [require-disable-reason](require-disable-reason.md) and [no-eslint-disable-comments](no-eslint-disable-comments.md).

## Examples

### Incorrect

```ts
/* oxlint-disable rules/no-node-imports -- CLI reads local files. */
import { readFile } from 'node:fs/promises'
import { join } from 'node:path' // oxlint-disable-line rules/no-node-imports -- Host path semantics.
```

### Correct

```ts
// oxlint-disable-next-line rules/no-node-imports -- The CLI reads local files.
import { readFile } from 'node:fs/promises'
```
