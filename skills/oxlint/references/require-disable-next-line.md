# rules/require-disable-next-line

Place an `oxlint-disable-next-line` comment immediately above each line that requires an exception.
List the affected rules and explain the reason after `--`.
The shared presets also enable [require-disable-reason](require-disable-reason.md) and [no-eslint-disable-comments](no-eslint-disable-comments.md).

```ts
// oxlint-disable-next-line rules/no-node-imports -- The CLI reads local files.
import { readFile } from 'node:fs/promises'
```
