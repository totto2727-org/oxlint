# @totto2727/oxlint

[Oxlint](https://oxc.rs/docs/guide/usage/linter.html) rules and a standard preset for JavaScript and TypeScript projects that use Effect.

## Usage

Check your source files with the configured preset:

```sh
npx oxlint --config .oxlintrc.mjs src
```

Replace `src` with your source directory.
For a `rules/<id>` diagnostic, open the matching [Oxlint skill rule page](skills/oxlint/SKILL.md).
The preset reports policy violations, such as `rules/no-let` for a `let` declaration.
`rules/no-for-loops` reports `for`, `for...of`, `for...in`, and `for await...of`.
Use collection combinators, `Effect.forEach`, or `Stream.runForEach` when they express the same behavior.
The shared presets require a reasoned `oxlint-disable-next-line` for inline exceptions and enable the rule that reports ESLint aliases.
Oxlint can hide these diagnostics when an Oxlint or ESLint directive disables all rules or the reporting rule on the diagnostic line.
If a loop is necessary, add `oxlint-disable-next-line rules/no-for-loops -- <reason>` above it.
The shared presets report empty object literals with [`rules/no-empty-object`](skills/oxlint/references/no-empty-object.md).
Represent an absent value explicitly instead of using an empty object as a placeholder.
`rules/no-local-export-list` requires named exports at their declarations, such as `export const value`, instead of a separate `export { value }`.
Use `export { value } from './source.ts'` to re-export from another module. Empty `export {}` module markers are allowed.
Tests use the same general rules as application files, plus Vitest rules for `*.test.ts` and `*.test.tsx`.
`rules/require-effect-vitest` reports imports and re-exports from `vitest` or `vite-plus/test` in any file. Import Vitest testing APIs from `@effect/vitest` instead.
Use Vitest's `test` instead of `it`, including inside `describe`.
ESM modules may use top-level `await` without a lint suppression.

## Key features

- Shared lint policies for JavaScript and TypeScript, with separate Effect tracing presets for applications and libraries.
- Required import extensions and configurable TypeScript or JavaScript output extensions.
- All native Oxlint rule categories, general-purpose built-in plugins, and incorporated Effect rules.
- ESM exports with TypeScript declarations.

## Prerequisites

- Node.js 24 or later.
- An ESM configuration.

## Setup

Install the plugin, Oxlint and its type-aware checker as development dependencies:

```sh
npm install --save-dev @totto2727/oxlint oxlint oxlint-tsgolint
```

Select the standard application preset in `.oxlintrc.mjs`:

```js
import preset from '@totto2727/oxlint/preset'
import { defineConfig } from 'oxlint'

export default defineConfig({ extends: [preset] })
```

For a library, import `@totto2727/oxlint/preset/library` instead.
If you upgrade from `0.1`, replace `/typescript` or `/effect` imports with the preset for your project.
If you used `typescriptRuleNames` or `effectRuleNames`, use the combined `presetRuleNames` list instead.
Remove explicit `rules/force-ts-extension` and `rules/no-js-extension-imports` entries. The standard preset uses `require-import-extension` and `consistent-import-extension` instead.

The preset enables all seven native rule categories as errors, including nursery rules, and turns on type-aware linting.
React, React Perf and JSX A11y are enabled alongside the general-purpose built-in plugins.
The built-in Vitest plugin and `rules/require-vitest-hooks` apply only to `*.test.ts` and `*.test.tsx` at any directory depth.
`rules/require-vitest-hooks` reports standalone setup and cleanup expressions outside hooks in recognized Vitest test modules and suites.
Put shared setup and cleanup in hooks, for example `beforeEach(() => vi.clearAllMocks())`.
When a test needs the result of setup, create it in that test with `const` instead of assigning it to a shared `let` in a hook.
Next.js, Vue and Jest are opt-in.
If you set `plugins` in your own config, include the preset plugins as well: `plugins: [...(preset.plugins ?? []), 'nextjs']`.
Set the environment for your runtime in your own config.
When native and custom rules conflict or report the same issue, the preset favors the custom policy unless the native rule provides better coverage.

## API

The default package export is the plugin.
All plugin rule IDs use the `rules/` prefix.
The `/preset` and `/preset/application` exports use the same application settings.
The `/preset/library` export changes the tracing policy.
In a workspace with both kinds of code, extend `/preset` and set `['error', 'library']` on `rules/effect-tracing` for library files in `overrides`.
The named export `presetRuleNames` lists the custom rules enabled in the shared presets.
The `compatibilityRuleNames` export is empty.

See [the preset source](https://github.com/totto2727-org/oxlint/blob/main/src/preset.ts) for conflict resolutions and their reasons.

All three presets disable `eslint/no-undef` for JavaScript, TypeScript and tests.
Run the TypeScript compiler to detect undeclared names in the files covered by your project.
The presets also disable `eslint/sort-keys`.
Keep object keys in the order required by initializer evaluation and enumeration.
For example, CVA uses variant key order when it assembles class names.

In ordinary TypeScript declaration files (`*.d.ts`), all three presets disable `import/unambiguous`.
This lets a declaration file introduce a virtual module or provide types for an untyped package.
A top-level import or export would turn that declaration into an augmentation of an existing module.
The rule remains active in implementation files, including `.ts`, `.tsx` and `.js`.

All three presets enable `eslint/no-void` with `allowAsStatement: true`.
A synchronous callback can use a statement such as `void upload()` before returning the boolean its caller requires.
The upload starts immediately. Give the operation a rejection handler when it needs to report a failure.
Use `await` when the caller needs the result or must wait for completion.
The rule reports `void` in an initializer or an expression-bodied arrow function.

All three presets configure `no-magic-numbers` with `ignore: [0, 1]`, `ignoreArrayIndexes: true` and `ignoreDefaultValues: true` in production files, while disabling it in `*.test.ts` and `*.test.tsx` files.
Only `0` and `1` are ignored as magic numbers; other numeric literals such as `-1`, `2` or `42` must be extracted into named constants.

### Function style

The shared, application and library presets set both function style rules to `error`.
`eslint/func-style` uses `expression` and permits both arrow functions and named `function` expressions for ordinary functions assigned to variables.
`react/function-component-definition` sets both `namedComponents` and `unnamedComponents` to `'arrow-function'` for the React components it detects.
Use arrow functions for those components, including inline components passed to `React.memo` or `React.forwardRef`.

```jsx
import * as React from 'react'

export const Card = () => <article />
export const MemoCard = React.memo(() => <article />)
export const SearchField = React.forwardRef(({ label }, ref) => <input aria-label={label} ref={ref} />)
```

```js
export const formatName = function formatName(name) {
  return name.trim()
}
```

Both rules report an error for `function Card() { return <article /> }`.
For `export default function Card() { return <article /> }`, the React rule reports the error.

### Import extensions

`require-import-extension` reports missing extensions without adding a guessed extension.
`consistent-import-extension` converts known extensions and keeps ESM and CommonJS module families separate.
The default mode is `ts`.

| Input          | `ts` mode | `js` mode |
| -------------- | --------- | --------- |
| `.js`, `.ts`   | `.ts`     | `.js`     |
| `.jsx`, `.tsx` | `.tsx`    | `.js`     |
| `.mjs`, `.mts` | `.mts`    | `.mjs`    |
| `.cjs`, `.cts` | `.cts`    | `.cjs`    |

Set `'rules/consistent-import-extension': ['error', { mode: 'js' }]` in your configuration's `rules` object for JavaScript output.
These rules check relative paths and slash-containing `#` paths, such as `#@/utils`, in imports, re-exports and literal dynamic imports.
They ignore slashless aliases such as `#utils`.
They preserve query strings and fragments and ignore bare package imports and non-code assets.

`no-index-filename` rejects files named `index.ts` or `index.tsx`, even if no code imports them.
Name the file for its purpose, such as `routes.ts` or `dashboard.tsx`, and update its import paths or package export targets.
The rule does not rename files automatically.

`no-import-from-barrel-package` reports named value imports and namespace imports from relative `index` files, including directory imports with an index file.
Import directly from the module that defines the value.
The standard preset does not guess which external package paths are barrels.
Set the rule's `checkPatterns` option to match specific package paths if those paths have suitable module subpaths.

`no-effect-import-as` and `no-effect-subpath-import` require unaliased named imports from Effect package roots and public category entry points.
Use `import { Effect, Schema } from 'effect'` and `import { HttpClient } from 'effect/http'` instead of namespace imports or individual module subpaths.
The rule treats a single segment that does not start with an uppercase letter as a category without checking the installed package's export map.
This convention also applies to legacy `effect/unstable/<category>` paths. The documented Schema JIT side-effect entry remains allowed.
Use the public nested UI entries in Effect 4.2 for rendering, Kit components and testing: `effect/ui/html`, `effect/ui/kit`, `effect/ui/html/testing` and `effect/ui/testing`.
The standalone `effect/ui/html/HtmlServerHttp`, `effect/ui/html/HtmlServerVite` and `effect/ui/html/MarkdownVite` entries are also allowed. Effect keeps these integrations separate from the browser category.

`no-raw-crypto` reports references to the global Web Crypto object, including access through `globalThis`, `global`, `self` and `window`.
It reports these references inside `Effect.tryPromise` callbacks as well.
It reports static imports, dynamic imports, direct `require` calls and re-exports of Node.js `node:crypto` and `crypto` with string literal specifiers.
Local bindings and type-only references are allowed.
The rule checks direct references and literal property names without tracing aliases of global objects.
The shared preset keeps `no-node-imports` active with no exceptions, so static `node:crypto` imports may produce both diagnostics.

For SHA-256 digests, import `Digest` from `effect/crypto`, get the `Digest.Digest` service and call `digest.digest(Digest.sha256, bytes)`.
Provide `Digest.layerWebCrypto` where you configure the services.
For secure random bytes and UUIDs, use `SecureRandom.SecureRandom` and provide `SecureRandom.layerWebCrypto`.
See the [Digest service](https://github.com/Effect-TS/effect/blob/effect%404.1.5/packages/effect/src/crypto/Digest.ts) and [SecureRandom service](https://github.com/Effect-TS/effect/blob/effect%404.1.5/packages/effect/src/crypto/SecureRandom.ts) in Effect 4.1.5.

`no-reflect` reports references to the global `Reflect` object, including method calls, computed access, destructuring, aliasing and access through `globalThis`, `global`, `self` and `window`.
Local bindings and type-only references are allowed.
Use explicit types, Effect `Schema`, `Record` or `Cloudflare.InferEnv` instead of bypassing TypeScript checks with `Reflect.*`.
If low-level reflection (such as a `Proxy` trap) is genuinely required, add `oxlint-disable-next-line rules/no-reflect -- <reason>` immediately above the reference. See [the rule reference](skills/oxlint/references/no-reflect.md).

`no-web-http` reports runtime references to the Web standard `Request`, `Response` and `Headers` globals, including constructors, static factories (`Response.json`, `Response.redirect`, `Response.error`), `instanceof` checks, destructuring, aliasing and access through `globalThis`, `global`, `self` and `window`.
Local bindings (such as `import { Headers } from 'effect/http'`) and type-only references (`fetch(request: Request): Promise<Response>`) are allowed.
Use Effect HTTP (`effect/http`: `HttpServerRequest`, `HttpServerResponse`, `HttpClientRequest`, `HttpClientResponse`, `Headers`, `FetchHttpClient`) instead.
If an external runtime boundary requires a Web primitive, add `oxlint-disable-next-line rules/no-web-http -- <reason>` immediately above the reference. See [the rule reference](skills/oxlint/references/no-web-http.md).

`no-await-promise-resolve` reports `await Promise.resolve(...)` and `await Promise.reject(...)` expressions, including access through `globalThis`, `global`, `self` and `window`, computed literal property access, parentheses and TypeScript assertions.
Local bindings that shadow `Promise` or a global receiver, other `Promise` methods (`Promise.all`, `Promise.race`, `Promise.allSettled`, `Promise.any`), ordinary `await` expressions and non-awaited `Promise.resolve(...)` or `Promise.reject(...)` calls are allowed.
Do not add a dummy `await Promise.resolve()` or `await Promise.reject()` to satisfy `require-await`; remove the unnecessary `async` modifier or redesign the function instead.
If an external runtime boundary genuinely requires an async function, add `oxlint-disable-next-line rules/no-await-promise-resolve -- <reason>` immediately above the `await` expression. See [the rule reference](skills/oxlint/references/no-await-promise-resolve.md).

`no-switch` reports `switch` statements. Use Effect `Match` (`Match.value`, `Match.tag`, `Match.tagsExhaustive`, `Match.literalsExhaustive`, `Match.exhaustive`) instead. See [the rule reference](skills/oxlint/references/no-switch.md).

`no-global-this` reports references to the global `globalThis` and Node.js `global` objects, including property access, destructuring, aliasing, access through `window` / `self`, and `typeof globalThis` / `typeof global` / `globalThis.*` type references (while allowing `globalThis.String.raw` and browser/Worker APIs like `window.matchMedia` and `self.postMessage`). Use `Context.Service` / `Layer` dependency injection and Effect platform/runtime modules instead of global state or ambient host globals. See [the rule reference](skills/oxlint/references/no-global-this.md).

`prefer-global-this-string-raw` reports bare global `String.raw` references and requires `globalThis.String.raw` so `String.raw` does not conflict with `import { String } from 'effect'`. See [the rule reference](skills/oxlint/references/prefer-global-this-string-raw.md).

`no-json-parse` reports calls to global `JSON.parse(...)`, including access through `globalThis`, `global`, `self` and `window`. Use `Schema.fromJsonString(...)` with `Schema.decodeUnknownEffect` or `Schema.decodeEffect` instead. See [the rule reference](skills/oxlint/references/no-json-parse.md).

`no-manual-url-assembly` reports template literals with interpolations and string `+` concatenations that assemble `http://` or `https://` URLs or query parameters (`?key=...`, `&key=...`). Use `HttpApi` / `HttpApiClient` from `effect/http-api` for REST APIs with dynamic path parameters (such as `/users/:id`), or `Url`, `UrlParams`, and `HttpClientRequest` from `effect/http` (or structured `new URL` / `URLSearchParams`) instead. Static constant URLs and non-URL text are allowed. See [the rule reference](skills/oxlint/references/no-manual-url-assembly.md).

`no-template-path-concat` reports template literal and `+` string concatenations that join `/` or `\` path separators onto `import.meta.dirname`, `import.meta.filename`, `__dirname`, `__filename`, or `process.cwd()`. Use `Path.Path` from `effect` (`path.join`, `path.resolve`, `path.resolveWithin`, with `Path.layer` or `NodePath.layer` from `@effect/platform-node`) instead. See [the rule reference](skills/oxlint/references/no-template-path-concat.md).

`prefer-satisfies-on-literals` reports `as T` assertions on object literals, array literals (including empty `[]`), primitive literals, and template literals. Use `satisfies T`, an explicit variable type annotation, or `Array.empty<T>()` for empty arrays instead. `as const` is allowed. See [the rule reference](skills/oxlint/references/prefer-satisfies-on-literals.md).

### Effect errors and validation

`no-effect-provide` reports calls that supply or override Effect dependencies. Keep requirements visible in leaf Effects, Streams, and Layers and move provision upstream.
True composition roots and test harnesses legitimately supply dependencies. Put each provision call on its own line, with an `oxlint-disable-next-line rules/no-effect-provide -- <reason>` immediately above it. Explain why that call belongs at the boundary and what it supplies. No filename or location is exempt.
Creating or merging `Context` values does not supply a dependency and needs no exception. See [the rule reference](skills/oxlint/references/no-effect-provide.md).

`no-layer-merge` reports `Layer.merge` and `Layer.mergeAll` calls. Keep dependency wiring centralized at the top-level composition root and chain `Layer.provideMerge` one layer at a time instead of combining layers with `Layer.merge` or `Layer.mergeAll`. Each `Layer.provideMerge` call at the composition root still requires its own reasoned `oxlint-disable-next-line rules/no-effect-provide -- <reason>`. If merging layers is genuinely required, add `oxlint-disable-next-line rules/no-layer-merge -- <reason>` immediately above the call. See [the rule reference](skills/oxlint/references/no-layer-merge.md).

`require-tagged-error` reports direct construction and subclassing of native errors and untagged `Data.Error`.
Use `Data.TaggedError` or `Schema.TaggedError` for application errors whether or not they have a `cause`.
If an error wraps a previous failure, retain the original value in a required `cause` field.
Use a separate tagged error for failures with no cause.
`no-optional-error-cause` reports optional `cause` declarations in tagged error definitions, including same-file type aliases, interfaces, and constant Schema field objects.
Use `cause: Schema.Unknown` or a required `cause: unknown` when wrapping a failure. Omit `cause` entirely when the error has no cause.
`no-error-property-access` checks JavaScript catch bindings and direct `Effect.try` or `Effect.tryPromise` callbacks, not typed failures that happen to be named `error`.
If an external API requires a native constructor, use a line-level suppression with the interoperability reason. `eslint/preserve-caught-error` still checks native rethrows.

`no-direct-tag-access` replaces `no-option-tag-comparison` and rejects direct `_tag` access, including literal brackets, optional chaining, destructuring and `in` checks.
Use `Option.isSome` or `Option.isNone` for `Option`, and `Result.isSuccess` or `Result.isFailure` for `Result`.
Use `Exit.isSuccess` or `Exit.isFailure` for `Exit`.
Use `Match.tag` or `Match.tagsExhaustive` for tagged domain values, such as values defined with `Data.TaggedClass` or `Data.TaggedError`.
The rule does not guess the receiver type or rewrite branches automatically.

`require-tagged-data` rejects handwritten `_tag` properties in TypeScript types, classes and object literals.
Define data with `Data.TaggedClass`, `Data.TaggedEnum`, `Schema.TaggedClass`, `Schema.TaggedStruct` or `Schema.TaggedUnion`.
Pair the `Data.TaggedEnum` type with `Data.taggedEnum` to create values.
Infer TypeScript types from those definitions instead of redeclaring the tag.
Keep `require-tagged-error` for error constructions that do not define a tag at all.

`prefer-schema-format-validation` reports inline regex tests that reject input by throwing, returning `Effect.fail(...)`, or yielding a newly constructed failure or `Effect.fail(...)`.
Define a named Schema for the format and its length or range constraints. This rule does not report ordinary regex classification or infer the domain of numeric comparisons.

`require-top-level-decoder` reports decoder construction inside a function.
Build decoders for fixed schemas at module scope so calls can reuse them.
If the schema depends on runtime input, or a factory builds and retains a decoder once per instance, suppress only the construction line and state why it cannot be hoisted.

```ts
// oxlint-disable-next-line rules/require-top-level-decoder -- The factory builds this decoder once from the selected schema and reuses it for every request.
const decode = Schema.decodeUnknownEffect(selectedSchema)
```

### Effect tracing

Use `application` mode for code that owns the trace.
`Effect.fn` records definition and call locations, and its named form adds a span.
Use `library` mode for reusable code.
`Effect.fnUntraced` leaves the decision to add a span to the caller.
Both modes report named callbacks written inline in `Effect.gen`.
See [the mode settings, examples, and exceptions](skills/oxlint/references/effect-tracing.md).

### Immutable data types

`no-readonly` reports handwritten TypeScript `readonly` modifiers (on properties, arrays, tuples, and mapped types) and `Readonly` utility type references (`Readonly`, `ReadonlyArray`, `NonEmptyReadonlyArray`, `ReadonlyRecord`, `ReadonlyMap`, `ReadonlySet`), including qualified references such as `Array.ReadonlyArray`, `Array.NonEmptyReadonlyArray`, and `Record.ReadonlyRecord`.
Use `Schema.Struct`, `Schema.Array`, `Schema.NonEmptyArray`, `Schema.Record`, or `Schema.Tuple`, and derive the type via `typeof MySchema.Type` or `Schema.Schema.Type<typeof MySchema>`.
These schemas infer immutable types by default. They do not freeze values at runtime.
If an external contract requires `readonly` or a `Readonly` utility type, suppress only the declaration line and state the reason.

## Development

For repository maintenance instructions, see [AGENTS.md](./AGENTS.md).

## License

[MIT](./LICENSE).
See [third-party notices](./THIRD-PARTY-NOTICES.md) for incorporated source licenses.
