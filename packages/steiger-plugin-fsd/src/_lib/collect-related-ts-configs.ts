import { findTsconfig, getExtendsChain, resolveExtendsChain } from 'get-tsconfig'
import type { TsconfigJson, TsconfigJsonResolved, TsconfigResult } from 'get-tsconfig'
import { dirname, join, resolve } from 'node:path'

/**
 * Collects the nearest tsconfig.json, with the values from its `extends` chain merged into it,
 * and the tsconfigs referenced by it, recursively, into a flat structure.
 *
 * Relative path aliases in the collected configs are replaced with absolute paths,
 * so that they do not depend on the current working directory.
 *
 * @example
 * ```json
 * // ./tsconfig.json
 * {
 *   "files": [],
 *   "references": [{ "path": "./tsconfig.node.json" }, { "path": "./tsconfig.app.json" }]
 * }
 * ```
 *
 * For this root config, the result contains the merged contents of `./tsconfig.json`,
 * followed by the merged contents of `./tsconfig.node.json` and `./tsconfig.app.json`.
 */
export function collectRelatedTsConfigs(searchPath: string): Array<TsconfigJsonResolved> {
  const tsconfigFile = findTsconfig(searchPath)

  if (tsconfigFile === undefined) {
    // The rules fall back to resolving relative imports, without any path aliases, when there is no tsconfig
    return [{}]
  }

  const configs: Array<TsconfigJsonResolved> = []
  const collectedConfigFiles = new Set<string>()

  const collectFrom = (tsconfigFile: string) => {
    // references may form a cycle or a diamond, so each config is collected only once
    if (collectedConfigFiles.has(tsconfigFile)) {
      return
    }
    collectedConfigFiles.add(tsconfigFile)

    const extendsChain = getExtendsChain(tsconfigFile)
    const config = resolveExtendsChain(extendsChain).config

    // keep the injected by `get-tsconfig` value out of configs that do not explicitly declare `moduleResolution`
    const declaresModuleResolution = extendsChain.some(
      ({ config }) => config.compilerOptions?.moduleResolution !== undefined,
    )
    if (!declaresModuleResolution && config.compilerOptions !== undefined) {
      delete config.compilerOptions.moduleResolution
    }

    configs.push(resolvePathAliases(config, extendsChain))

    for (const reference of config.references ?? []) {
      collectFrom(resolveReferencePath(reference.path, tsconfigFile))
    }
  }

  collectFrom(tsconfigFile)

  return configs
}

/**
 * `get-tsconfig` keeps the values of `compilerOptions.paths` as they are written in the config
 * that declared them: relative to its `baseUrl`, or to the folder of that config when there is
 * no `baseUrl`. The module resolver used by `resolveImport` instead interprets relative paths
 * relative to the current working directory, so we resolve them to absolute paths upfront.
 * This also keeps path aliases of an extended config nested in a folder (e.g. a config in
 * `./.nuxt/` declaring `'~/*': ['../*']`) anchored to that folder instead of the launch folder.
 */
function resolvePathAliases(config: TsconfigJsonResolved, extendsChain: ReadonlyArray<TsconfigResult<TsconfigJson>>) {
  const compilerOptions = config.compilerOptions
  if (compilerOptions?.paths === undefined) {
    return config
  }

  // `baseUrl` and `paths` are relative to the config that declared them, not to the one extending it
  const configWithPaths = extendsChain.find(({ config }) => config.compilerOptions?.paths !== undefined)

  let absoluteBaseUrl: string | undefined
  for (const { path, config } of extendsChain) {
    const baseUrl = config.compilerOptions?.baseUrl
    if (baseUrl !== undefined) {
      absoluteBaseUrl = resolve(dirname(path), baseUrl)
      break
    }
  }
  // Path aliases are relative to `baseUrl` when it is set, otherwise to the config declaring them
  const baseForPaths = absoluteBaseUrl ?? dirname((configWithPaths ?? extendsChain[0]).path)

  const absolutePaths: Record<string, Array<string>> = {}
  for (const [alias, paths] of Object.entries(compilerOptions.paths)) {
    absolutePaths[alias] = paths.map((path) => resolve(baseForPaths, path))
  }

  const compilerOptionsWithAbsolutePaths = { ...compilerOptions, paths: absolutePaths }
  if (absoluteBaseUrl !== undefined) {
    compilerOptionsWithAbsolutePaths.baseUrl = absoluteBaseUrl
  }

  return { ...config, compilerOptions: compilerOptionsWithAbsolutePaths }
}

function resolveReferencePath(referencePath: string, referencingConfigFile: string) {
  const path = referencePath.endsWith('.json') ? referencePath : join(referencePath, 'tsconfig.json')
  return resolve(dirname(referencingConfigFile), path)
}
