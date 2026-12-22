import { join } from 'node:path'
import mock from 'mock-fs'
import { afterAll, beforeAll, expect, test } from 'vitest'

import { collectRelatedTsConfigs } from './collect-related-ts-configs.js'

const root = join('/', 'project')

beforeAll(() => {
  mock({
    [join(root, 'solution', 'tsconfig.json')]: JSON.stringify({
      files: [],
      references: [{ path: './tsconfig.app.json' }, { path: './nested' }],
    }),
    [join(root, 'solution', 'tsconfig.app.json')]: JSON.stringify({
      compilerOptions: { baseUrl: '.', paths: { '@/*': ['./*'] } },
    }),
    [join(root, 'solution', 'nested', 'tsconfig.json')]: JSON.stringify({
      compilerOptions: { module: 'ESNext' },
    }),
    [join(root, 'circular', 'tsconfig.json')]: JSON.stringify({
      files: [],
      references: [{ path: './tsconfig.app.json' }],
    }),
    [join(root, 'circular', 'tsconfig.app.json')]: JSON.stringify({
      references: [{ path: './tsconfig.json' }],
    }),
    [join(root, 'nuxt', 'tsconfig.json')]: JSON.stringify({ extends: './.nuxt/tsconfig.json' }),
    [join(root, 'nuxt', '.nuxt', 'tsconfig.json')]: JSON.stringify({
      compilerOptions: { paths: { '~': ['..'], '~/*': ['../*'] } },
    }),
    [join(root, 'base-url', 'tsconfig.json')]: JSON.stringify({ extends: './base/tsconfig.json' }),
    [join(root, 'base-url', 'base', 'tsconfig.json')]: JSON.stringify({
      compilerOptions: { baseUrl: '.', paths: { '@/*': ['./*'] } },
    }),
    [join(root, 'self', 'tsconfig.json')]: JSON.stringify({
      compilerOptions: { baseUrl: './src', paths: { '~': ['./'], '~/*': ['./*'] } },
    }),
    [join(root, 'declared', 'tsconfig.json')]: JSON.stringify({
      compilerOptions: { moduleResolution: 'Bundler' },
    }),
  })
})

afterAll(() => {
  mock.restore()
})

test('collects the main and the referenced tsconfigs into a flat structure', () => {
  const solutionDir = join(root, 'solution')

  expect(collectRelatedTsConfigs(solutionDir)).toEqual([
    {
      files: [],
      references: [{ path: './tsconfig.app.json' }, { path: './nested' }],
      compilerOptions: {},
    },
    { compilerOptions: { baseUrl: solutionDir, paths: { '@/*': [join(solutionDir, '*')] } } },
    { compilerOptions: { module: 'esnext' } },
  ])
})

test('collects each config once when references form a cycle', () => {
  const circularDir = join(root, 'circular')

  expect(collectRelatedTsConfigs(circularDir)).toEqual([
    {
      files: [],
      references: [{ path: './tsconfig.app.json' }],
      compilerOptions: {},
    },
    { references: [{ path: './tsconfig.json' }], compilerOptions: {} },
  ])
})

test('keeps the module resolution strategy that the config declares itself', () => {
  const [config] = collectRelatedTsConfigs(join(root, 'declared'))

  expect(config.compilerOptions).toMatchObject({ moduleResolution: 'bundler' })
})

test('resolves path aliases of an extended config relative to the folder of that config', () => {
  const nuxtDir = join(root, 'nuxt')

  expect(collectRelatedTsConfigs(nuxtDir)).toMatchObject([
    { compilerOptions: { paths: { '~': [nuxtDir], '~/*': [join(nuxtDir, '*')] } } },
  ])
})

test('resolves path aliases and baseUrl of an extended config relative to the folder of that config', () => {
  const baseUrlDir = join(root, 'base-url')
  const baseDir = join(baseUrlDir, 'base')

  expect(collectRelatedTsConfigs(baseUrlDir)).toEqual([
    { compilerOptions: { baseUrl: baseDir, paths: { '@/*': [join(baseDir, '*')] } } },
  ])
})

test('resolves self-declared path aliases and baseUrl to absolute paths', () => {
  const selfDir = join(root, 'self')
  const srcDir = join(selfDir, 'src')

  expect(collectRelatedTsConfigs(selfDir)).toEqual([
    {
      compilerOptions: {
        baseUrl: srcDir,
        paths: { '~': [srcDir], '~/*': [join(srcDir, '*')] },
      },
    },
  ])
})

test('returns a config without options when there is no tsconfig', () => {
  expect(collectRelatedTsConfigs(join(root, 'nonexistent'))).toEqual([{}])
})
