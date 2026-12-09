# rules/no-layer-merge

## What it does

Reports calls to `Layer.merge` and `Layer.mergeAll` from `effect` or `effect/Layer`. Both the application and library presets enable the rule as an error in production code, entrypoints and tests. It has no options or automatic location exemptions.

The rule recognizes static Effect module imports, including renamed imports, static members, and functions reached through local `const` aliases and object destructuring. It checks both direct and curried calls, including calls inside `pipe`.

`Layer.provideMerge`, `Layer.provide`, `Context.merge`, and unrelated `merge` or `mergeAll` functions are not reported by this rule.

## How to fix

Keep dependency wiring centralized at the top-level composition root. Instead of combining layers with `Layer.merge` or `Layer.mergeAll`, chain `Layer.provideMerge` one layer at a time so each service dependency is supplied explicitly.

Because `Layer.provideMerge` supplies dependencies, pair each call at the composition root with its own reasoned `oxlint-disable-next-line rules/no-effect-provide -- <reason>`.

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

Suppress only when merging independent layers cannot be expressed as a `Layer.provideMerge` chain (for example, a dedicated composition boundary that must merge dynamically assembled independent layers). Put a reasoned `oxlint-disable-next-line rules/no-layer-merge -- <reason>` immediately above the `merge` or `mergeAll` call. Do not disable this rule for an entire file or directory.
