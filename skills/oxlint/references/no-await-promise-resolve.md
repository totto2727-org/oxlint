# rules/no-await-promise-resolve

## What it does

Reports `await Promise.resolve(...)` and `await Promise.reject(...)` expressions, including access through `globalThis`, `global`, `self`, or `window`, computed literal property access, and expressions wrapped in parentheses or TypeScript type assertions. Both the application and library presets enable the rule as an error. It has no options.

Local bindings that shadow `Promise` or a global receiver, other `Promise` methods (`Promise.all`, `Promise.race`, `Promise.allSettled`, `Promise.any`), ordinary `await` expressions, and `Promise.resolve(...)` or `Promise.reject(...)` calls that are not directly awaited are allowed.

## How to fix

Do not add a dummy `await Promise.resolve()` or `await Promise.reject()` to silence `require-await`. Remove the unnecessary `async` modifier when the function does not perform asynchronous work, return a direct value or Effect, or redesign the function signature.

```ts
const compute = (value: number): number => value + 1
```

## When to suppress

Suppress only at an external runtime contract boundary that strictly requires an `async` function or dummy microtask yield with no real asynchronous work. Put a reasoned `oxlint-disable-next-line rules/no-await-promise-resolve -- <reason>` immediately above the `await` expression. Do not disable this rule for an entire file or directory.
