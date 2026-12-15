# rules/require-tagged-data

## What it does

Reports handwritten `_tag` properties in TypeScript types, interfaces, classes, and object literals. Enabled as an error in both `application` and `library` presets. No options.

## Examples

### Incorrect

```ts
interface Pending {
  _tag: 'Pending'
  id: string
}

const state = { _tag: 'Pending' as const, id: '1' }
```

### Correct

```ts
import { Data, Schema } from 'effect'

class Pending extends Data.TaggedClass('Pending')<{ id: string }> {}

const Failed = Schema.TaggedStruct('Failed', { reason: Schema.String })
```

## When to suppress

Effect provides `Data.TaggedClass`, `Data.taggedEnum`, `Schema.TaggedClass`, `Schema.TaggedStruct`, and the tagged error APIs. Never compromise: if this usage can be removed through any design change or refactoring, large or small, remove every occurrence. Suppress with `oxlint-disable-next-line rules/require-tagged-data -- <reason>` only when application-level changes cannot resolve it, such as an external library type constraint.
