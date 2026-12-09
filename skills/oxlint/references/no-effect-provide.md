# rules/no-effect-provide

## What it does

Reports calls to Effect APIs that supply a program's dependencies or override its environment. Both the application and library presets enable the rule as an error in production code, entrypoints and tests. It has no options or automatic location exemptions.

The rule recognizes static Effect module imports, including renamed imports, static members, and functions reached through local `const` aliases and object destructuring. It checks both direct and curried calls, including calls inside `pipe`.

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

Creating or merging `Context` values is allowed because it does not apply dependencies to a consumer. Unrelated `provide` functions are also allowed. Combining layers with `Layer.merge` or `Layer.mergeAll` is separately disallowed by [`rules/no-layer-merge`](no-layer-merge.md); chain `Layer.provideMerge` one layer at a time at the composition root with a reasoned `rules/no-effect-provide` suppression per call.

## How to fix

Let a leaf Effect, Stream or Layer declare its service requirements. Move provision up to the composition root instead of silently choosing implementations in leaf code. For example, expose `loadReport` with its `ReportStore` requirement instead of closing it over the production store in the module that defines it.

## When to suppress

A true composition root legitimately supplies production services. A test harness legitimately supplies fixtures or test services. In both cases, put each provision call on its own line and put a reasoned `oxlint-disable-next-line` comment immediately above the method or function name the rule highlights.

```ts
import { Effect } from 'effect'

import { loadReport, ProductionReportStore } from './report.ts'

export const program = loadReport.pipe(
  // oxlint-disable-next-line rules/no-effect-provide -- This entrypoint supplies the production report store to the application.
  Effect.provide(ProductionReportStore),
)
```

In a test harness, state what the fixture replaces and why the test needs it. Do not disable this rule for the file or test directory.
