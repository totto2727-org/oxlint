#!/usr/bin/env node
// oxlint-disable-next-line rules/no-node-imports -- The CI command uses Git's file selection and ignore rules.
import { execFileSync } from 'node:child_process'
// oxlint-disable-next-line rules/no-node-imports -- The CLI reads the selected working-tree files.
import { readFile } from 'node:fs/promises'

import { Predicate } from 'effect'
import { parse } from 'oxc-parser'

import { matchesEslintDisable } from './rules/no-eslint-disable-comments.ts'
import { getOxlintDisableDirective, hasDisableReason } from './rules/require-disable-reason.ts'

const fileStart = 0
const maxListingBytes = 67_108_864
const firstUserArgument = 2
const pathspecs = process.argv.slice(firstUserArgument)
const protectedRules = new Set(['no-eslint-disable-comments', 'require-disable-next-line', 'require-disable-reason'])

const violation = (value: string): string | undefined => {
  if (matchesEslintDisable(value)) {
    return 'Use oxlint-disable-next-line instead of an ESLint alias.'
  }
  const directive = getOxlintDisableDirective(value)
  if (Predicate.isNullish(directive)) {
    return undefined
  }
  if (directive !== 'oxlint-disable-next-line' || !hasDisableReason(value)) {
    return 'Use oxlint-disable-next-line with a reason.'
  }
  const [targets = ''] = value
    .trimStart()
    .slice(directive.length)
    .split(/\s--\s/u)
  if (targets.split(',').some((target) => protectedRules.has(target.trim().replace(/^rules\//u, '')))) {
    return 'Keep suppression policy rules enabled.'
  }
  return undefined
}

// oxlint-disable-next-line node/no-sync -- Git enumerates the CI input once before parsing begins.
const listing = execFileSync(
  'git',
  ['ls-files', '-z', '--cached', '--others', '--exclude-standard', '--', ...pathspecs],
  { encoding: 'utf8', maxBuffer: maxListingBytes },
)
const files = new Set(listing.split('\0').filter((path) => /\.(?:[cm]?[jt]s|[jt]sx)$/iu.test(path)))

const checkFile = async (path: string): Promise<void> => {
  const source = await readFile(path, 'utf8').catch((error: unknown) => {
    if (Predicate.hasProperty(error, 'code') && error.code === 'ENOENT') {
      return
    }
    throw error
  })
  if (!Predicate.isString(source)) {
    return
  }
  // Oxlint parses JSX in JavaScript files before applying its filename policy.
  const options = /\.[cm]?js$/iu.test(path) ? { lang: 'jsx' as const } : undefined
  const parsed = await parse(path, source, options)
  parsed.errors.forEach(({ message }) => {
    process.stderr.write(`${path}: ${message}\n`)
    process.exitCode = 1
  })
  parsed.comments.forEach(({ value, start }) => {
    const message = violation(value)
    if (Predicate.isNotNullish(message)) {
      const line = source.slice(fileStart, start).split(/\r\n|[\r\n\u2028\u2029]/u).length
      process.stderr.write(`${path}:${line}: ${message}\n`)
      process.exitCode = 1
    }
  })
}

// oxlint-disable-next-line rules/no-for-loops -- Read one source file at a time to bound open descriptors and parser memory.
for (const path of files) {
  // oxlint-disable-next-line no-await-in-loop -- Await each read before opening the next file.
  await checkFile(path)
}
