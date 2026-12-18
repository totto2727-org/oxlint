import { NodeServices } from '@effect/platform-node'
import { expect, layer } from '@effect/vitest'
import { Effect, FileSystem, Path, Schema, Stream } from 'effect'
import { ChildProcess } from 'effect/process'

import preset from './preset.ts'

const config = { rules: { 'eslint/no-void': preset.rules['eslint/no-void'] } }
const decodeJson = Schema.decodeEffect(Schema.fromJsonString(Schema.Unknown))

layer(NodeServices.layer)('shared no-void rule', (it) => {
  it.effect('accepts a standalone statement and reports both void expressions', () =>
    Effect.gen(function* () {
      const fs = yield* FileSystem.FileSystem
      const path = yield* Path.Path
      const cli = yield* path.fromFileUrl(new URL('bin/oxlint', import.meta.resolve('oxlint/package.json')))
      const fixtureRoot = path.resolve('tmp')
      yield* fs.makeDirectory(fixtureRoot, { recursive: true })
      const cwd = yield* fs.makeTempDirectoryScoped({ directory: fixtureRoot, prefix: 'void-statements-' })
      yield* fs.writeFileString(path.join(cwd, 'config.json'), JSON.stringify(config))
      yield* fs.writeFileString(
        path.join(cwd, 'actions.ts'),
        [
          'declare const upload: () => Promise<void>',
          'export const onDrop = () => { void upload() }',
          'export const onClick = () => void upload()',
          'export const discarded = void upload()',
        ].join('\n'),
      )
      const handle = yield* ChildProcess.make(
        process.execPath,
        [cli, '--threads=1', '--config', 'config.json', '--format=json', 'actions.ts'],
        { cwd },
      )
      const [stdout, exitCode] = yield* Effect.all(
        [Stream.mkString(Stream.decodeText(handle.stdout)), handle.exitCode],
        { concurrency: 'unbounded' },
      )
      expect(exitCode).toBe(1)
      expect(yield* decodeJson(stdout)).toMatchObject({
        diagnostics: [
          { code: 'eslint(no-void)', labels: [{ span: { line: 3 } }] },
          { code: 'eslint(no-void)', labels: [{ span: { line: 4 } }] },
        ],
      })
    }),
  )
})
