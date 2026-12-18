import { NodeServices } from '@effect/platform-node'
import { expect, layer } from '@effect/vitest'
import { Effect, FileSystem, Path, Schema, Stream } from 'effect'
import { ChildProcess } from 'effect/process'

import preset from './preset.ts'

const config = { rules: { 'no-magic-numbers': preset.rules['no-magic-numbers'] } }
const decodeJson = Schema.decodeEffect(Schema.fromJsonString(Schema.Unknown))

layer(NodeServices.layer)('shared no-magic-numbers rule', (it) => {
  it.effect('allows 0 and 1 while reporting other magic numbers', () =>
    Effect.gen(function* () {
      const fs = yield* FileSystem.FileSystem
      const path = yield* Path.Path
      const cli = yield* path.fromFileUrl(new URL('bin/oxlint', import.meta.resolve('oxlint/package.json')))
      const fixtureRoot = path.resolve('tmp')
      yield* fs.makeDirectory(fixtureRoot, { recursive: true })
      const cwd = yield* fs.makeTempDirectoryScoped({ directory: fixtureRoot, prefix: 'magic-numbers-' })
      yield* fs.writeFileString(path.join(cwd, 'config.json'), JSON.stringify(config))
      yield* fs.writeFileString(
        path.join(cwd, 'numbers.ts'),
        [
          'export const isEmpty = (count: number): boolean => count === 0',
          'export const increment = (count: number): number => count + 1',
          'export const double = (count: number): number => count * 2',
          'export const decrement = (count: number): number => count + -1',
          'export const answer = (count: number): number => count + 42',
        ].join('\n'),
      )
      const handle = yield* ChildProcess.make(
        process.execPath,
        [cli, '--threads=1', '--config', 'config.json', '--format=json', 'numbers.ts'],
        { cwd },
      )
      const [stdout, exitCode] = yield* Effect.all(
        [Stream.mkString(Stream.decodeText(handle.stdout)), handle.exitCode],
        { concurrency: 'unbounded' },
      )
      expect(exitCode).toBe(1)
      expect(yield* decodeJson(stdout)).toMatchObject({
        diagnostics: [
          { code: 'eslint(no-magic-numbers)', labels: [{ span: { line: 3 } }] },
          { code: 'eslint(no-magic-numbers)', labels: [{ span: { line: 4 } }] },
          { code: 'eslint(no-magic-numbers)', labels: [{ span: { line: 5 } }] },
        ],
      })
    }),
  )
})
