import * as fs from 'node:fs'
import { sep, join } from 'node:path'
import { parse as parseNearestTsConfig } from 'tsconfck'
import { getLayers, isSliced, unslicedLayers, type LayerName } from '@feature-sliced/filesystem'
import type { Folder, PartialDiagnostic, Rule } from '@steiger/toolkit'

import { indexSourceFiles } from '../_lib/index-source-files.js'
import { collectRelatedTsConfigs } from '../_lib/collect-related-ts-configs.js'
import { resolveDependency } from '../_lib/resolve-dependency.js'
import type { FSDPluginOptions } from '../_lib/plugin-options.js'
import { NAMESPACE } from '../constants.js'
import { extractDependencies, getSourceType } from '../_language-tools/index.js'

const insignificantSlice = {
  name: `${NAMESPACE}/insignificant-slice` as const,
  async check(root, _ruleOptions?: unknown, { additionalSegments = [] }: FSDPluginOptions = {}) {
    const diagnostics: Array<PartialDiagnostic> = []

    const layers = getLayers(root)
    const references = await traceSliceReferences(root, additionalSegments)

    for (const [sourceLocationKey, targetLocationKeys] of references) {
      const [sourceLayerName, ...slicePathSegments] = sourceLocationKey.split(sep) as [LayerName, ...string[]]
      if (!isSliced(sourceLayerName) || sourceLayerName === 'pages') {
        continue
      }

      const layer = layers[sourceLayerName]
      if (layer === undefined) {
        continue
      }
      const slicePath = join(layer.path, ...slicePathSegments)

      if (targetLocationKeys.size === 1) {
        const referenceLocationKey = [...targetLocationKeys][0]
        if (unslicedLayers.includes(referenceLocationKey)) {
          if (referenceLocationKey !== 'app') {
            diagnostics.push({
              message: `This slice has only one reference on layer "${referenceLocationKey}". Consider moving this code to "${referenceLocationKey}".`,
              location: { path: slicePath },
            })
          }
        } else {
          diagnostics.push({
            message: `This slice has only one reference in slice "${referenceLocationKey}". Consider merging them.`,
            location: { path: slicePath },
          })
        }
      } else if (targetLocationKeys.size === 0) {
        diagnostics.push({
          message: `This slice has no references. Consider removing it.`,
          location: { path: slicePath },
        })
      }
    }

    return { diagnostics }
  },
} satisfies Rule

export default insignificantSlice

async function traceSliceReferences(root: Folder, additionalSegments: Array<string>) {
  const sourceFileIndex = indexSourceFiles(root, additionalSegments)
  const parseResult = await parseNearestTsConfig(root.children[0]?.path ?? root.path)
  const tsConfigs = collectRelatedTsConfigs(parseResult)
  const references = new Map<string, Set<string>>()

  for (const sourceFile of Object.values(sourceFileIndex)) {
    const thisFileLocationKey = [sourceFile.layerName, sourceFile.sliceName].filter(Boolean).join(sep)

    const sourceType = getSourceType(sourceFile.file.path)
    if (!sourceType) continue

    const dependencies = await extractDependencies(sourceFile.file.path)
    for (const dependency of dependencies) {
      const resolvedDependency = resolveDependency(
        dependency.path,
        sourceFile.file.path,
        tsConfigs,
        fs.existsSync,
        fs.existsSync,
      )
      if (resolvedDependency === null) {
        continue
      }

      const dependencyLocation = sourceFileIndex[resolvedDependency]
      if (dependencyLocation === undefined || sourceFile.layerName === dependencyLocation.layerName) {
        continue
      }

      const dependencyLocationKey = [dependencyLocation.layerName, dependencyLocation.sliceName]
        .filter(Boolean)
        .join(sep)

      if (thisFileLocationKey !== dependencyLocationKey) {
        if (!references.has(dependencyLocationKey)) {
          references.set(dependencyLocationKey, new Set())
        }
        references.get(dependencyLocationKey)?.add(thisFileLocationKey)
      }
    }

    if (!references.has(thisFileLocationKey)) {
      references.set(thisFileLocationKey, new Set())
    }
  }

  return references
}
