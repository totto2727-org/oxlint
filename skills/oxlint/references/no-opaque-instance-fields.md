# rules/no-opaque-instance-fields

## What it does

Reports instance fields, instance methods, or constructors added to a class extending Effect `Schema.Opaque`. Keep the opaque class body empty (or use `static` members only).

## Examples

### Incorrect

```ts
import { Schema } from 'effect'

class UserId extends Schema.Opaque<UserId>()(Schema.String) {
  label = 'user'
  format() {
    return this.label
  }
}
```

### Correct

```ts
import { Schema } from 'effect'

class UserId extends Schema.Opaque<UserId>()(Schema.String) {}

const formatUserId = (id: UserId): string => `user:${id}`
```

If the value needs more data, model that data in the schema rather than attaching fields to the class.

[Implementation](https://github.com/totto2727-org/oxlint/blob/main/src/upstream/effect/no-opaque-instance-fields.ts) · [Acceptance cases](https://github.com/totto2727-org/oxlint/blob/main/src/upstream/effect/rules.test.ts)
