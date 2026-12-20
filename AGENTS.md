# @totto2727/oxlint

Oxlint plugin and standard presets (`application` / `library`) for JavaScript and TypeScript projects using Effect. Consumer setup and rule references belong in [README.md](./README.md) and [oxlint-docs](https://oxlint.totto2727.dev).

## Commands

Run from the repository root inside `nix develop`:

- `vp install --frozen-lockfile` — install locked dependencies (`pnpm-lock.yaml` only, `pnpm@12.23.0`).
- `vp run fix` — format and apply supported lint fixes.
- `vp run check` — check formatting, lint (loads the local TypeScript plugin directly), and source types.
- `vp run test` — run unit and `RuleTester` suites.
- `vp run build` / `vp run package` — build ESM + declarations via `vp pack` and inspect package contents.
- `vp run ci` / `vp run --no-cache ci` — run checks, tests, build, and package inspection.
- `npm pack --pack-destination tmp` — pack a consumer archive (create ignored `tmp/` first).
- `actionlint .github/workflows/ci.yml .github/workflows/publish.yml` — validate workflows when available.

## Architecture and rules

- Resolve repeated conflicts with normal Effect or framework usage in `src/preset.ts`. Keep custom rules requiring reasoned inline exceptions enabled. Document every disabled native rule inline in `src/preset.ts`.
- Keep common settings in `sharedConfig` and mode differences (`application` vs `library`) in `modeRules`. Scope Vitest and `rules/require-vitest-hooks` to `*.test.ts` and `*.test.tsx`; keep Next.js, Vue, and Jest opt-in.
- Keep incorporated MIT Effect rules in `src/upstream/effect/` with tests and record the upstream revision in `THIRD-PARTY-NOTICES.md` (do not replace with an external plugin).
- The package is ESM-only with `types` before `import` in `exports`. For export or preset changes, install a packed archive into an isolated consumer under `tmp/` and verify strict `NodeNext` compilation and runtime execution.
- Preset composition and rule resolution contracts are modeled in `specs/preset-resolution.fsl`.

## Toolchain and maintenance

- Keep `minimumReleaseAge: 1440`, `minimumReleaseAgeStrict: true`, caret ranges, and official `vite@*`/`vitest@*` overrides in `pnpm-workspace.yaml`. Keep the stable `typescript-api` alias separate from the dev compiler.
- Keep strictest before `node-ts` in `tsconfig.json`, `dist/**` excluded from formatting/linting, `cache.output: ['dist/**']`, no semicolons, single quotes, width 120, and unwrapped Markdown.
- Keep Nix flakes exporting development shells only (`default` and hook-free `ci`) and shared `totto2727-org/monorepo` CI/`publish-npm@main` actions on `@main`. Do not merge PRs, publish locally, or create `CLAUDE.md`.
- To refresh [skills/oxlint/SKILL.md](skills/oxlint/SKILL.md), run `nix develop --command node sync-oxlint-skill.ts /path/to/oxlint-docs`, review incorporated Effect rule pages against `src/upstream/effect/`, then run `nix develop --command vp fmt skills/oxlint` and `vp run ci`.
