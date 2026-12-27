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

## Configs

- `recommended` -- Rules that suit most FSD projects. The set only changes in major versions.
- `strict` -- Everything in `recommended`, plus stricter rules on imports and exports. The set may change in minor versions.

## Rules

The built-in rules check for the project's adherence to [Feature-Sliced Design](https://fsd.how/). You can also [write your own rules](#custom-rules).

💼 Configurations enabled in.

✅ Set in the `recommended` configuration.

☑️ Set in the `strict` configuration.

🔧 Automatically fixable by the `--fix` CLI option.

| Rule                                                                                                                                                             | Description                                                                      | 💼    | 🔧  |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- | ----- | --- |
| [fsd/ambiguous-slice-names](https://github.com/feature-sliced/steiger/blob/master/packages/steiger-plugin-fsd/src/ambiguous-slice-names/README.md)               | Forbid slice names that match a segment name in `shared`.                        | ☑️ ✅ |     |
| [fsd/excessive-slicing](https://github.com/feature-sliced/steiger/blob/master/packages/steiger-plugin-fsd/src/excessive-slicing/README.md)                       | Forbid too many ungrouped slices or slices in one group.                         | ☑️ ✅ |     |
| [fsd/forbidden-imports](https://github.com/feature-sliced/steiger/blob/master/packages/steiger-plugin-fsd/src/forbidden-imports/README.md)                       | Forbid imports from higher layers and cross-imports between slices.              | ☑️ ✅ |     |
| [fsd/no-cross-imports](https://github.com/feature-sliced/steiger/blob/master/packages/steiger-plugin-fsd/src/no-cross-imports/README.md)                         | Forbid cross-imports between slices on the same layer.                           | ☑️    |     |
| [fsd/no-higher-level-imports](https://github.com/feature-sliced/steiger/blob/master/packages/steiger-plugin-fsd/src/no-higher-level-imports/README.md)           | Forbid imports from higher layers.                                               | ☑️    |     |
| [fsd/inconsistent-naming](https://github.com/feature-sliced/steiger/blob/master/packages/steiger-plugin-fsd/src/inconsistent-naming/README.md)                   | Require consistent pluralization of entity names.                                | ☑️ ✅ | 🔧  |
| [fsd/insignificant-slice](https://github.com/feature-sliced/steiger/blob/master/packages/steiger-plugin-fsd/src/insignificant-slice/README.md)                   | Discourage slices with one reference or none.                                    | ☑️ ✅ |     |
| [fsd/no-layer-public-api](https://github.com/feature-sliced/steiger/blob/master/packages/steiger-plugin-fsd/src/no-layer-public-api/README.md)                   | Forbid index files at the layer level.                                           | ☑️ ✅ |     |
| [fsd/no-public-api-sidestep](https://github.com/feature-sliced/steiger/blob/master/packages/steiger-plugin-fsd/src/no-public-api-sidestep/README.md)             | Forbid imports that bypass a slice's public API.                                 | ☑️ ✅ |     |
| [fsd/no-reserved-folder-names](https://github.com/feature-sliced/steiger/blob/master/packages/steiger-plugin-fsd/src/no-reserved-folder-names/README.md)         | Forbid subfolders in segments that are named like other segments.                | ☑️ ✅ |     |
| [fsd/no-segmentless-slices](https://github.com/feature-sliced/steiger/blob/master/packages/steiger-plugin-fsd/src/no-segmentless-slices/README.md)               | Forbid slices without segments.                                                  | ☑️ ✅ |     |
| [fsd/no-segments-on-sliced-layers](https://github.com/feature-sliced/steiger/blob/master/packages/steiger-plugin-fsd/src/no-segments-on-sliced-layers/README.md) | Forbid segments placed directly in sliced layers.                                | ☑️ ✅ |     |
| [fsd/no-ui-in-app](https://github.com/feature-sliced/steiger/blob/master/packages/steiger-plugin-fsd/src/no-ui-in-app/README.md)                                 | Forbid the `ui` segment in `app`.                                                | ☑️ ✅ |     |
| [fsd/public-api](https://github.com/feature-sliced/steiger/blob/master/packages/steiger-plugin-fsd/src/public-api/README.md)                                     | Require a public API for slices and for segments on sliceless layers.            | ☑️ ✅ | 🔧  |
| [fsd/repetitive-naming](https://github.com/feature-sliced/steiger/blob/master/packages/steiger-plugin-fsd/src/repetitive-naming/README.md)                       | Discourage repetitive parts in slice names (e.g. `homePage`, `aboutPage`).       | ☑️ ✅ |     |
| [fsd/segments-by-purpose](https://github.com/feature-sliced/steiger/blob/master/packages/steiger-plugin-fsd/src/segments-by-purpose/README.md)                   | Discourage segments named by essence (e.g. `hooks`, `utils`) instead of purpose. | ☑️ ✅ |     |
| [fsd/shared-lib-grouping](https://github.com/feature-sliced/steiger/blob/master/packages/steiger-plugin-fsd/src/shared-lib-grouping/README.md)                   | Forbid too many ungrouped modules in `shared/lib`.                               | ☑️ ✅ |     |
| [fsd/typo-in-layer-name](https://github.com/feature-sliced/steiger/blob/master/packages/steiger-plugin-fsd/src/typo-in-layer-name/README.md)                     | Forbid typos in layer names.                                                     | ☑️ ✅ |     |
| [fsd/no-processes](https://github.com/feature-sliced/steiger/blob/master/packages/steiger-plugin-fsd/src/no-processes/README.md)                                 | Discourage the deprecated `processes` layer.                                     | ☑️ ✅ |     |
| [fsd/import-locality](https://github.com/feature-sliced/steiger/blob/master/packages/steiger-plugin-fsd/src/import-locality/README.md)                           | Require relative imports within a slice and absolute imports between slices.     | ☑️    |     |
| [fsd/no-wildcard-exports](https://github.com/feature-sliced/steiger/blob/master/packages/steiger-plugin-fsd/src/no-wildcard-exports/README.md)                   | Forbid wildcard re-exports (`export *`) in public APIs.                          | ☑️    |     |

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
