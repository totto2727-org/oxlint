# rules/no-effect-provide

## What it does

Reports calls to Effect APIs that supply a program's dependencies or override its environment. Enabled as an error in both `application` and `library` presets across production code, entrypoints, and tests. No options or location exemptions.

Recognizes static Effect module imports (including aliases), static members, local `const` aliases, object destructuring, and direct or curried calls inside `pipe`.

| Module                        | Operations                                                                                              |
| ----------------------------- | ------------------------------------------------------------------------------------------------------- |
| `Effect`, `Stream`, `Channel` | `provide`, `provideContext`, `provideService`, `provideServiceEffect`, `updateContext`, `updateService` |
| `Effect` only                 | `setContext`, `updateServiceScoped`                                                                     |
| `Layer`                       | `provide`, `provideMerge`, `updateService`                                                              |
| `Sink`                        | `provideContext`, `provideService`                                                                      |
| `Scope`                       | `provide`, `use`                                                                                        |
| `Command`                     | `provide`, `provideSync`, `provideEffect`                                                               |
| `HttpRouter`                  | `provideRequest`                                                                                        |
| `Workflow`                    | `provideScope`                                                                                          |

Allows creating or merging `Context` values and unrelated `provide` functions. Combining layers with `Layer.merge` / `Layer.mergeAll` is disallowed by [`rules/no-layer-merge`](no-layer-merge.md).

## Examples

### Incorrect

```ts
import { Effect } from 'effect'

import { loadReport, ProductionReportStore } from './report.ts'

// Supplying dependencies inside leaf logic hides service requirements
export const runReport = loadReport.pipe(Effect.provide(ProductionReportStore))
```

### Correct

```ts
import { Effect } from 'effect'

import { loadReport, ProductionReportStore } from './report.ts'

// Keep requirements visible in leaf modules; wire only at the composition root
export const program = loadReport.pipe(
  // oxlint-disable-next-line rules/no-effect-provide -- Composition root supplies the production report store.
  Effect.provide(ProductionReportStore),
)
```

## When to suppress

Suppress only at a true composition root or test harness. Put each provision call on its own line with a reasoned `oxlint-disable-next-line rules/no-effect-provide -- <reason>` immediately above it. Do not disable this rule for an entire file or directory.
