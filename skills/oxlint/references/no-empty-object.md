# rules/no-empty-object

Do not use empty object literals as values.

## Purpose and behavior

The rule reports `{}` in JavaScript and TypeScript expressions. Comments, parentheses, type assertions, and `satisfies` do not change the result. Return values, defaults, and fallbacks are subject to the same rule.
The rule does not report empty destructuring patterns, type literals, interfaces, or blocks.
An object with a property or a spread is not an empty literal. The rule does not evaluate whether the object will have keys at runtime.

## Options

The rule has no options. The shared presets enable it as `error` for both applications and libraries. In a custom config that loads the plugin, add `'rules/no-empty-object': 'error'` to `rules`.

## Invalid example

```ts
const profile = profiles.find((entry) => entry.id === id) ?? {}
```

## Valid example

```ts
import { Option } from 'effect'

const profile = Option.fromUndefinedOr(profiles.find((entry) => entry.id === id))
```

## Fixes and exceptions

The rule has no automatic fix. Use a value that represents the intended meaning, such as `Option.none()` for an absent value. Do not use `null` or disguise the same empty placeholder with a spread or a constructor.
If a host or protocol requires an empty object, add `// oxlint-disable-next-line rules/no-empty-object -- reason` above the literal. Name the requirement in `reason`.

## Source and tests

[Implementation](https://github.com/totto2727-org/oxlint/blob/main/src/rules/no-empty-object.ts) · [Tests](https://github.com/totto2727-org/oxlint/blob/main/src/rules/no-empty-object.test.ts)
