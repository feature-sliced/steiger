# Steiger

[![NPM Version](https://img.shields.io/npm/v/steiger)](https://www.npmjs.com/package/steiger)

Universal file structure and project architecture linter.

_It's pronounced "STY-kh-er" — like **tiger** with an S up front and the "ch" of **loch** for the G. ("Steiger" is Dutch for "scaffold".)_

> [!NOTE]
> The project is in beta and in active development. Some APIs may change.

> [!NOTE]
> Version 0.5.0 introduced a new config file format. We have a codemod to automatically update your config, see the [migration guide](https://github.com/feature-sliced/steiger/blob/master/MIGRATION_GUIDE.md).

## Features

- Built-in set of rules to validate adherence to [Feature-Sliced Design](https://fsd.how/)
- Watch mode
- Rule configurability
- Language server
- Extensions for [VS Code](https://marketplace.visualstudio.com/items?itemName=feature-sliced.steiger-vscode), [other VS Code-based editors](https://open-vsx.org/extension/feature-sliced/steiger-vscode) and [JetBrains IDEs](https://plugins.jetbrains.com/plugin/35319-steiger)

## Installation

```bash
npm i -D steiger

# If you want to check compliance to Feature-Sliced Design, also install this:
npm i -D @feature-sliced/steiger-plugin
```

## Usage

```bash
npx steiger ./src
```

To run in watch mode, add `-w`/`--watch` to the command:

```bash
npx steiger ./src --watch
```

To report errors only and hide warnings, use `--ignore-warnings`. `--ignore-warnings` cannot be used together with `--fail-on-warnings`.

```bash
npx steiger ./src --ignore-warnings
```

To use a specific configuration file instead of searching for one, pass `--config` (or `-c`) with a path to it:

```bash
npx steiger ./src --config ./steiger.config.ts
```

## Performance profiling

If Steiger feels slow, you can find out which rules take the most time by enabling timing output with the `TIMING` environment variable.

```bash
TIMING=1 npx steiger ./src
```

Steiger prints a table to **stderr** that shows how long each rule took to run, sorted from slowest to fastest. Durations are in milliseconds. In watch mode (`--watch`), Steiger prints a fresh table on every re-run after the project files change.

```
┌─────────┬───────────────────────────┬──────────┐
│ (index) │           Rule            │ Duration │
├─────────┼───────────────────────────┼──────────┤
│    0    │   'fsd/forbidden-imports' │  340.12  │
│    1    │   'fsd/public-api'        │  120.45  │
│    2    │   'fsd/import-locality'   │   85.30  │
└─────────┴───────────────────────────┴──────────┘
```

`TIMING` accepts any value to enable timing, except `0`, `false`, and an empty value. Unsetting it disables timing.

```bash
TIMING=1 npx steiger ./src       # enabled
TIMING=0 npx steiger ./src       # disabled
TIMING=false npx steiger ./src   # disabled
```

> [!NOTE]
> Rules run concurrently, so each rule's duration is an independent measurement that can overlap with others in wall-clock time. Compare rules against each other, but do not sum the durations to estimate total runtime.

## Configuration

Steiger is zero-config! If you don't want to disable certain rules, you can safely skip this section.

Steiger is configurable via `cosmiconfig`. That means that you can create a `steiger.config.ts` or `steiger.config.js` file in the root of your project to configure the rules. Import `{ defineConfig } from "steiger"` to get autocompletion.

The config file shape is highly inspired by ESLint's config file, so if you have configured ESLint before, you'll find it easy to configure Steiger.

### Example

```javascript
// ./steiger.config.js
import { defineConfig } from 'steiger'
import fsd from '@feature-sliced/steiger-plugin'

export default defineConfig([
  ...fsd.configs.recommended,
  {
    // disable the `public-api` rule for files in the Shared layer
    files: ['./src/shared/**'],
    rules: {
      'fsd/public-api': 'off',
    },
  },
])
```

> [!NOTE]
> All glob patterns are relative to the configuration file location.

> [!TIP]
> If you want Steiger to ignore certain files, add an object like this to the config array:
>
> ```js
> defineConfig([, /* … */ { ignores: ['**/__mocks__/**'] }])
> ```

<details>
  <summary>Comprehensive showcase of the config file syntax</summary>

```javascript
// ./steiger.config.ts
import { defineConfig } from 'steiger'
import fsd from '@feature-sliced/steiger-plugin'

export default defineConfig([
  ...fsd.configs.recommended,
  {
    // ignore all mock files for all rules
    ignores: ['**/__mocks__/**'],
  },
  {
    files: ['./src/shared/**'],
    rules: {
      // disable public-api rule for files in /shared folder
      'fsd/public-api': 'off',
    },
  },
  {
    files: ['./src/widgets/**'],
    ignores: ['**/discount-offers/**'],
    rules: {
      // disable no-segmentless-slices rule for all widgets except /discount-offers
      'fsd/no-segmentless-slices': 'off',
    },
  },
])
```

[You can see more examples here](../../CONFIG_EXAMPLES.md)

</details>

### Migration from 0.4.0

Version 0.5.0 introduced a new config file format. Follow the [instructions](../../MIGRATION_GUIDE.md) to migrate your config file.

## Rules

The built-in rules check for the project's adherence to [Feature-Sliced Design](https://fsd.how/). You can also [write your own rules](#custom-rules).

<table>
<thead>
  <tr>
    <th>Rule</th>
    <th>Description</th>
  </tr>
</thead>
<tbody>
  <tr> <td><a href="https://github.com/feature-sliced/steiger/blob/master/packages/steiger-plugin-fsd/src/ambiguous-slice-names/README.md"><code>fsd/ambiguous-slice-names</code></a></td> <td>Forbid slice names that that match some segment’s name in the Shared layer.</td> </tr>
  <tr> <td><a href="https://github.com/feature-sliced/steiger/blob/master/packages/steiger-plugin-fsd/src/excessive-slicing/README.md"><code>fsd/excessive-slicing</code></a></td> <td>Forbid having too many ungrouped slices or too many slices in a group.</td> </tr>
  <tr> <td><a href="https://github.com/feature-sliced/steiger/blob/master/packages/steiger-plugin-fsd/src/forbidden-imports/README.md"><code>fsd/forbidden-imports</code></a></td> <td>Forbid imports from higher layers and cross-imports between slices on the same layer.</td> </tr>
  <tr> <td><a href="https://github.com/feature-sliced/steiger/blob/master/packages/steiger-plugin-fsd/src/no-cross-imports/README.md"><code>fsd/no-cross-imports</code></a></td> <td>[disabled] Forbid cross-imports between slices on the same layer.</td> </tr>
  <tr> <td><a href="https://github.com/feature-sliced/steiger/blob/master/packages/steiger-plugin-fsd/src/no-higher-level-imports/README.md"><code>fsd/no-higher-level-imports</code></a></td> <td>[disabled] Forbid imports from higher layers.</td> </tr>
  <tr> <td><a href="https://github.com/feature-sliced/steiger/blob/master/packages/steiger-plugin-fsd/src/inconsistent-naming/README.md"><code>fsd/inconsistent-naming</code></a></td> <td>Ensure that all entities are named consistently in terms of pluralization.</td> </tr>
  <tr> <td><a href="https://github.com/feature-sliced/steiger/blob/master/packages/steiger-plugin-fsd/src/insignificant-slice/README.md"><code>fsd/insignificant-slice</code></a></td> <td>Detect slices that have just one reference or no references to them at all.</td> </tr>
  <tr> <td><a href="https://github.com/feature-sliced/steiger/blob/master/packages/steiger-plugin-fsd/src/no-layer-public-api/README.md"><code>fsd/no-layer-public-api</code></a></td> <td>Forbid index files on the layer level.</td> </tr>
  <tr> <td><a href="https://github.com/feature-sliced/steiger/blob/master/packages/steiger-plugin-fsd/src/no-public-api-sidestep/README.md"><code>fsd/no-public-api-sidestep</code></a></td> <td>Forbid going around the public API of a slice to import directly from an internal module in a slice.</td> </tr>
  <tr> <td><a href="https://github.com/feature-sliced/steiger/blob/master/packages/steiger-plugin-fsd/src/no-reserved-folder-names/README.md"><code>fsd/no-reserved-folder-names</code></a></td> <td>Forbid subfolders in segments that have the same name as other conventional segments.</td> </tr>
  <tr> <td><a href="https://github.com/feature-sliced/steiger/blob/master/packages/steiger-plugin-fsd/src/no-segmentless-slices/README.md"><code>fsd/no-segmentless-slices</code></a></td> <td>Forbid slices that don't have any segments.</td> </tr>
  <tr> <td><a href="https://github.com/feature-sliced/steiger/blob/master/packages/steiger-plugin-fsd/src/no-segments-on-sliced-layers/README.md"><code>fsd/no-segments-on-sliced-layers</code></a></td> <td>Forbid segments (like ui, lib, api ...) that appear directly in sliced layer folders (entities, features, ...)</td> </tr>
  <tr> <td><a href="https://github.com/feature-sliced/steiger/blob/master/packages/steiger-plugin-fsd/src/no-ui-in-app/README.md"><code>fsd/no-ui-in-app</code></a></td> <td>Forbid having the <code>ui</code> segment on the App layer.</td> </tr>
  <tr> <td><a href="https://github.com/feature-sliced/steiger/blob/master/packages/steiger-plugin-fsd/src/public-api/README.md"><code>fsd/public-api</code></a></td> <td>Require slices (and segments on sliceless layers like Shared) to have a public API definition.</td> </tr>
  <tr> <td><a href="https://github.com/feature-sliced/steiger/blob/master/packages/steiger-plugin-fsd/src/repetitive-naming/README.md"><code>fsd/repetitive-naming</code></a></td> <td>Ensure that all entities are named consistently in terms of pluralization.</td> </tr>
  <tr> <td><a href="https://github.com/feature-sliced/steiger/blob/master/packages/steiger-plugin-fsd/src/segments-by-purpose/README.md"><code>fsd/segments-by-purpose</code></a></td> <td>Discourage the use of segment names that group code by its essence, and instead encourage grouping by purpose</td> </tr>
  <tr> <td><a href="https://github.com/feature-sliced/steiger/blob/master/packages/steiger-plugin-fsd/src/shared-lib-grouping/README.md"><code>fsd/shared-lib-grouping</code></a></td> <td>Forbid having too many ungrouped modules in <code>shared/lib</code>.</td> </tr>
  <tr> <td><a href="https://github.com/feature-sliced/steiger/blob/master/packages/steiger-plugin-fsd/src/typo-in-layer-name/README.md"><code>fsd/typo-in-layer-name</code></a></td> <td>Ensure that all layers are named without any typos.</td> </tr>
  <tr> <td><a href="https://github.com/feature-sliced/steiger/blob/master/packages/steiger-plugin-fsd/src/no-processes/README.md"><code>fsd/no-processes</code></a></td> <td>Discourage the use of the deprecated Processes layer.</td> </tr>
  <tr> <td><a href="https://github.com/feature-sliced/steiger/blob/master/packages/steiger-plugin-fsd/src/import-locality/README.md"><code>fsd/import-locality</code></a></td> <td>[disabled] Require that imports from the same slice be relative and imports from one slice to another be absolute.</td> </tr>
  <tr> <td><a href="https://github.com/feature-sliced/steiger/blob/master/packages/steiger-plugin-fsd/src/no-wildcard-exports/README.md"><code>fsd/no-wildcard-exports</code></a></td> <td>[disabled] Forbid wildcard re-exports (<code>export * from</code>) in public APIs.</td> </tr>
</tbody>
</table>

### Custom rules

> [!WARNING]
> The rule API is not stable yet. Expect breaking changes in future releases.

Install [`@steiger/toolkit`](https://www.npmjs.com/package/@steiger/toolkit) to write your own rules. A rule receives the root folder and returns diagnostics. To use it, put it in a plugin and enable it in `steiger.config.ts`:

```ts
import { defineConfig } from 'steiger'
import { createPlugin, findAllRecursively, type Rule } from '@steiger/toolkit'

const noJsFiles = {
  name: 'my-rules/no-js-files',
  check(root) {
    const jsFiles = findAllRecursively(root, (node) => node.type === 'file' && node.path.endsWith('.js'))

    return {
      diagnostics: jsFiles.map((file) => ({
        message: 'Use TypeScript instead of JavaScript.',
        location: { path: file.path },
      })),
    }
  },
} satisfies Rule

const myPlugin = createPlugin({
  meta: { name: 'my-rules', version: '1.0.0' },
  ruleDefinitions: [noJsFiles],
})

export default defineConfig([myPlugin, { rules: { 'my-rules/no-js-files': 'error' } }])
```

## Contribution

Feel free to report an issue or open a discussion. Ensure you read our [Code of Conduct](../../CODE_OF_CONDUCT.md) first though :)

To get started with the codebase, see our [Contributing guide](../../CONTRIBUTING.md).

## Legal info

Project licensed under [MIT License](../../LICENSE.md). [Here's what it means](https://choosealicense.com/licenses/mit/)
