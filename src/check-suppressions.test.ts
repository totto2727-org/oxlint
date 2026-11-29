// oxlint-disable-next-line rules/no-node-imports -- The CLI assertion uses Node's subprocess result type.
import type { SpawnSyncReturns } from 'node:child_process'
// oxlint-disable-next-line rules/no-node-imports -- Exercise the command in an independent Git checkout.
import { execFileSync, spawnSync } from 'node:child_process'
// oxlint-disable-next-line rules/no-node-imports -- The CLI discovers source files on disk.
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
// oxlint-disable-next-line rules/no-node-imports -- Resolve the source entry before changing the child process directory.
import { fileURLToPath } from 'node:url'

import { describe, expect, test } from 'vite-plus/test'

const cli = fileURLToPath(new URL('check-suppressions.ts', import.meta.url))

describe('suppression checks in CI', () => {
  test('finds suppressed directives while preserving examples and ordinary exceptions', async () => {
    await mkdir('tmp', { recursive: true })
    const cwd = await mkdtemp('tmp/suppressions-')
    try {
      // oxlint-disable-next-line node/no-sync -- Initialize the checkout before adding fixture files.
      execFileSync('git', ['init', '--quiet'], { cwd })
      await writeFile(
        `${cwd}/example.tsx`,
        [
          'export const text = "// oxlint-disable"',
          'export const view = <div>/* eslint-disable-line */</div>',
          '// oxlint-disable-next-line rules/no-let -- external boundary',
          'let value = 1',
        ].join('\n'),
      )
      // oxlint-disable-next-line node/no-sync -- Assert the exit status and stderr of each invocation.
      const run = (): SpawnSyncReturns<string> => spawnSync(process.execPath, [cli], { cwd, encoding: 'utf8' })
      expect(run().status).toBe(0)
      await writeFile(
        `${cwd}/bad.tsx`,
        [
          '/* oxlint-disable -- all */',
          '// oxlint-disable rules/require-disable-next-line -- self',
          'export const view = <div>{/* oxlint-disable-line rules/no-let -- jsx */}</div>',
          '// oxlint-disable-next-line no-console, rules/require-disable-reason -- self',
          '// eslint-disable-next-line no-console -- alias',
          '// oxlint-disable-next-line rules/no-let',
        ].join('\n'),
      )
      const result = run()
      expect(result.status).toBe(1)
      expect(
        result.stderr
          .split('\n')
          .filter(Boolean)
          .map((line) => line.split(': ').at(0)),
      ).toStrictEqual(['bad.tsx:1', 'bad.tsx:2', 'bad.tsx:3', 'bad.tsx:4', 'bad.tsx:5', 'bad.tsx:6'])
    } finally {
      await rm(cwd, { recursive: true, force: true })
    }
  })
})
