# rules/prefer-global-this-string-raw

## What it does

Reports bare global `String.raw` references (tagged templates, function calls, and direct references, including computed literal access such as `String['raw']`). Enabled as an error in both `application` and `library` presets. No options.

Allows `globalThis.String.raw`, locally shadowed `String` bindings (such as `import { String } from 'effect'`), other `String` methods (`String.fromCharCode`), and unrelated `.raw` properties.

## Examples

### Incorrect

```ts
const escaped = String.raw`a\nb`
const joined = String.raw({ raw: ['a', 'b'] }, 1)
```

### Correct

```ts
import { String } from 'effect'

const escaped = globalThis.String.raw`a\nb`
const empty = String.isEmpty(escaped)
```

## When to suppress

Use `globalThis.String.raw` instead of bare `String.raw` to avoid name conflicts with `import { String } from 'effect'`. Never compromise: if this usage can be removed through any design change or refactoring, large or small, remove every occurrence. Suppress with `oxlint-disable-next-line rules/prefer-global-this-string-raw -- <reason>` only when application-level changes cannot resolve it, such as an external library type constraint.
