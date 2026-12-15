# rules/no-unused-internal

## What it does

Reports `@internal` exports that are unused in production code, leaked through public re-exports, or referenced by public type signatures. Run lint from the project workspace so cross-file usage is checked.

## Examples

### Incorrect

```ts
/** @internal */
export const helper = (value: string) => value.trim()

// Leaking an @internal symbol through a public re-export or public signature
export { helper } from './internal.ts'
export const run = (input: InternalConfig): void => {}
```

### Correct

```ts
// Keep file-private helpers unexported
const helper = (value: string) => value.trim()

// Expose a public type for public signatures instead of an @internal type
export interface PublicConfig {
  readonly timeoutMs: number
}
export const run = (input: PublicConfig): void => {}
```

[Implementation](https://github.com/totto2727-org/oxlint/blob/main/src/upstream/effect/no-unused-internal.ts) · [Multi-file acceptance cases](https://github.com/totto2727-org/oxlint/blob/main/src/upstream/effect/rules.test.ts)
