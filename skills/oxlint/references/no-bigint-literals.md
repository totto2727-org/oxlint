# rules/no-bigint-literals

## What it does

Reports BigInt literals (`1n`, `9_007_199_254_740_993n`) and requires `BigInt(...)` calls instead. Use a string argument for values beyond `Number.MAX_SAFE_INTEGER`.

## Examples

### Incorrect

```ts
const zero = 0n
const large = 9_007_199_254_740_993n
```

### Correct

```ts
const zero = BigInt(0)
const large = BigInt('9007199254740993')
```

Review the automatic fix when the original literal uses another radix or a unary minus.

[Implementation](https://github.com/totto2727-org/oxlint/blob/main/src/upstream/effect/no-bigint-literals.ts) · [Acceptance cases](https://github.com/totto2727-org/oxlint/blob/main/src/upstream/effect/rules.test.ts)
