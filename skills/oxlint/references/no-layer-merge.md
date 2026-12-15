# rules/no-layer-merge

## What it does

Reports calls to `Layer.merge` and `Layer.mergeAll` from `effect` or `effect/Layer`, including renamed imports, aliases, destructuring, and piped calls. Enabled as an error in both `application` and `library` presets. No options.

Allows `Layer.provideMerge`, `Layer.provide`, `Context.merge`, and unrelated `merge` / `mergeAll` functions.

## Examples

### Incorrect

```ts
import { Layer } from 'effect'

import { AppConfigLive } from './config.ts'
import { DatabaseLive } from './database.ts'
import { ReportStoreLive } from './report.ts'

export const AppLive = Layer.mergeAll(AppConfigLive, DatabaseLive, ReportStoreLive)
```

### Correct

```ts
import { Layer } from 'effect'

import { AppConfigLive } from './config.ts'
import { DatabaseLive } from './database.ts'
import { ReportStoreLive } from './report.ts'

export const AppLive = ReportStoreLive.pipe(
  // oxlint-disable-next-line rules/no-effect-provide -- Composition root wires the database dependency into ReportStoreLive.
  Layer.provideMerge(DatabaseLive),
  // oxlint-disable-next-line rules/no-effect-provide -- Composition root wires application configuration into the service graph.
  Layer.provideMerge(AppConfigLive),
)
```

## When to suppress

Suppress only when merging independent layers cannot be expressed as a `Layer.provideMerge` chain (for example, dynamically assembled independent layers at a composition boundary). Put a reasoned `oxlint-disable-next-line rules/no-layer-merge -- <reason>` immediately above the call. Do not disable this rule for an entire file or directory.
