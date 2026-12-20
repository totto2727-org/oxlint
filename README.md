# @totto2727/oxlint

[Oxlint](https://oxc.rs/docs/guide/usage/linter.html) rules and standard presets for JavaScript and TypeScript projects using Effect.
Full rule guides and examples are published at [oxlint.totto2727.dev](https://oxlint.totto2727.dev) and indexed in [skills/oxlint/SKILL.md](skills/oxlint/SKILL.md).

## Usage

Run Oxlint with the configured preset:

```sh
npx oxlint --config .oxlintrc.mjs src
```

When a `rules/<id>` diagnostic is reported, consult [oxlint.totto2727.dev](https://oxlint.totto2727.dev) or the matching page in [skills/oxlint/SKILL.md](skills/oxlint/SKILL.md).
Inline exceptions require a reasoned `oxlint-disable-next-line <rule> -- <reason>` comment (ESLint disable aliases are rejected).

## Key features

- Shared lint policies for JavaScript and TypeScript with Effect-specific rules and separate `application` / `library` tracing modes.
- Required and normalized import extensions (`ts` or `js` output mode) for relative and `#` subpath imports.
- All seven native Oxlint rule categories (including `nursery`) with type-aware linting, general-purpose built-in plugins, React, React Perf, JSX A11y, and incorporated MIT Effect rules.
- Scoped file overrides: Vitest plugin and `rules/require-vitest-hooks` enabled (and `no-magic-numbers` disabled) on `*.test.ts`/`*.test.tsx`, `import/unambiguous` disabled on `*.d.ts`, and `import/no-default-export` disabled on Vite/Playwright/Alchemy config files.
- `no-magic-numbers` ignores `0`, `1`, array indexes, and default values in production files.
- ESM-only package with TypeScript declarations.

## Prerequisites

- Node.js 24 or later.
- An ESM configuration file.

## Setup

Install the plugin, Oxlint, and its type-aware checker:

```sh
npm install --save-dev @totto2727/oxlint oxlint oxlint-tsgolint
```

Extend the standard application preset in `.oxlintrc.mjs`:

```js
import preset from '@totto2727/oxlint/preset'
import { defineConfig } from 'oxlint'

export default defineConfig({ extends: [preset] })
```

For a library, import `@totto2727/oxlint/preset/library` instead (sets `rules/effect-tracing` to `library` mode).
Next.js, Vue, and Jest plugins are opt-in; when overriding `plugins`, include `...(preset.plugins ?? [])`.

## API

| Export                                 | Description                                                                    |
| -------------------------------------- | ------------------------------------------------------------------------------ |
| `@totto2727/oxlint` (default)          | Oxlint JS plugin providing all `rules/*` diagnostics                           |
| `@totto2727/oxlint/preset`             | Standard application preset (`rules/effect-tracing: ['error', 'application']`) |
| `@totto2727/oxlint/preset/application` | Alias of `/preset`                                                             |
| `@totto2727/oxlint/preset/library`     | Library preset (`rules/effect-tracing: ['error', 'library']`)                  |
| `presetRuleNames`                      | Named export listing all custom rule IDs enabled in the shared presets         |
| `compatibilityRuleNames`               | Named export retained for backwards compatibility (empty)                      |

### Common configuration notes

- **Mixed workspaces**: Extend `/preset` and set `'rules/effect-tracing': ['error', 'library']` in `overrides` for library files.
- **Import extension mode**: Defaults to `ts` (`.ts`/`.tsx`/`.mts`/`.cts`). Set `'rules/consistent-import-extension': ['error', { mode: 'js' }]` for JavaScript output.
- **Rule details & conflict resolutions**: See [oxlint.totto2727.dev](https://oxlint.totto2727.dev), [skills/oxlint/SKILL.md](skills/oxlint/SKILL.md), and [src/preset.ts](./src/preset.ts).

## Development

For repository maintenance instructions, see [AGENTS.md](./AGENTS.md).

## License

[MIT](./LICENSE).
See [third-party notices](./THIRD-PARTY-NOTICES.md) for incorporated source licenses.
