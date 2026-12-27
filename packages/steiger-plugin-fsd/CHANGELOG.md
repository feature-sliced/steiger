# @feature-sliced/steiger-plugin

## 0.10.0

### Minor Changes

- [#327](https://github.com/feature-sliced/steiger/pull/327) [`4461f27`](https://github.com/feature-sliced/steiger/commit/4461f277d9bf269b78c1bc87d8fb9de8b6c66d68) Thanks [@Solant](https://github.com/Solant)! - add `strict` preset

### Patch Changes

- [#324](https://github.com/feature-sliced/steiger/pull/324) [`cbf6c1d`](https://github.com/feature-sliced/steiger/commit/cbf6c1d23b0cf414bfe5c9384b6883127a236044) Thanks [@sevenv1](https://github.com/sevenv1)! - Report the real layer folder path in `insignificant-slice` diagnostics when layers use ordering prefixes (such as `5_entities` or `_entities`).

- [#328](https://github.com/feature-sliced/steiger/pull/328) [`9464330`](https://github.com/feature-sliced/steiger/commit/9464330fd82fec01e436daaeb16d75353bfe14d2) Thanks [@Solant](https://github.com/Solant)! - pin tsconfck version

## 0.9.0

### Minor Changes

- [#318](https://github.com/feature-sliced/steiger/pull/318) [`ac2c688`](https://github.com/feature-sliced/steiger/commit/ac2c6885aa984edf7e9b893bffcfd3283aee8b13) Thanks [@Gaic4o](https://github.com/Gaic4o)! - Add an `additionalSegments` option to `createFsdPlugin`. FSD rules then recognize slices whose only segments have project-specific names.

### Patch Changes

- [#317](https://github.com/feature-sliced/steiger/pull/317) [`ebbb3fb`](https://github.com/feature-sliced/steiger/commit/ebbb3fb979bfe56d53edb2f0a7bba6aaee90faa5) Thanks [@Gaic4o](https://github.com/Gaic4o)! - Fix false cross-import errors when a grouped slice imports through a file-based `@x` public API, such as `role/@x/security-module/user.ts`.

- [#321](https://github.com/feature-sliced/steiger/pull/321) [`c608bb0`](https://github.com/feature-sliced/steiger/commit/c608bb0b87c1115149654c671a2bdae1cc30a697) Thanks [@bra31k](https://github.com/bra31k)! - Move `@steiger/toolkit` to `dependencies`, so the published type declarations resolve for consumers.

- [#314](https://github.com/feature-sliced/steiger/pull/314) [`d31040c`](https://github.com/feature-sliced/steiger/commit/d31040ca03d861978f5d00981398938525b18a83) Thanks [@Gaic4o](https://github.com/Gaic4o)! - fix false `typo-in-layer-name` errors for layers with a prefixed folder name, such as `_pages` or `6_shared`

## 0.8.2

### Patch Changes

- [#295](https://github.com/feature-sliced/steiger/pull/295) [`5861595`](https://github.com/feature-sliced/steiger/commit/586159533c3c7d0bc7fd6db51aa57b183f571a8e) Thanks [@Solant](https://github.com/Solant)! - include re-exports in dependency extraction for the dependency-based rules

- [#305](https://github.com/feature-sliced/steiger/pull/305) [`a7f9958`](https://github.com/feature-sliced/steiger/commit/a7f9958b1c1230ec87eea32a084eff73623da306) Thanks [@phrimm136](https://github.com/phrimm136)! - fix false `no-cross-imports` and `forbidden-imports` errors for `@x` cross-imports in layers with a prefixed folder name, such as `_entities` or `1_entities`

## 0.8.1

### Patch Changes

- [#286](https://github.com/feature-sliced/steiger/pull/286) [`63501ae`](https://github.com/feature-sliced/steiger/commit/63501ae71dac69d31fb7ab3dda2ae55c12824a1e) Thanks [@shubhambaghel34](https://github.com/shubhambaghel34)! - Replace legacy `__dirname` usage with `import.meta.dirname` and remove the obsolete CommonJS shim injection so the packages work cleanly in modern ESM runtimes.

## 0.8.0

### Minor Changes

- 2d8411e: refactor diagnostic location to use `start` and `end` ranges instead of a single `line`/`column`
- 2d8411e: add line and column numbers to import-related diagnostics
- 04e0ae2: add the `no-wildcard-exports` rule, which forbids `export * from` and `export * as ns from` in public APIs. The rule is disabled by default.

### Patch Changes

- 2d8411e: cache the result of `resolveImport` calls to speed up dependency resolution
- 2bb9afe: Fix stale package versions in the --version output.
- 4fbedf6: add fall back to sequential parser load

## 0.7.0

### Minor Changes

- fe45525: add fs cache for import rules
- 3bdcb95: extend segments-by-purpose rule to forbid more essence-based and framework-specific segment names

### Patch Changes

- 4fbedf6: add fall back to sequential parser load

## 0.6.0

### Minor Changes

- 12bb1a2: replace dependency extraction algorithm with tree-sitter, add support for astro and svelte files

### Patch Changes

- ac8320b: Cleanup package.json

## 0.5.8

### Patch Changes

- 26e2f71: Add support for prefixed layers
- 5f1cf86: Ignore neutral words like k8s, kubernetes, and media in fsd/inconsistent-naming
- f618107: Add `import-locality` rule

## 0.5.7

### Patch Changes

- c99ae46: Add repository field to package.json files for better npm metadata

  Added repository field to all public packages pointing to the GitHub repository with appropriate directory paths. This helps users find the source code repository and specific package directories within the monorepo.

- 0a95a0d: Add homepage link in package.json

## 0.5.6

### Patch Changes

- 4e331fb: Split `forbidden-imports` rule into granular `no-higher-level-imports` and `no-cross-imports` rules for better flexibility
  The `forbidden-imports` rule still remains for backward compatibility. If you want to use the new rules, enable them explicitly in the config and disable the `forbidden-imports` rule.
- 1281d60: Support `sliceA/@x/sliceB/index.ts` as cross-import public APIs

## 0.5.5

### Patch Changes

- b8d083c: Add support for multiple public APIs like `index.client.js` and `index.server.js`

## 0.5.4

### Patch Changes

- b55545e: Change the plugin name string to match the npm package name
- 26130b5: Add an exception to the `insignificant-slice` rule when the only usage site is the App layer

## 0.5.3

### Patch Changes

- Republish the package to fix a publishing error

## 0.5.2

### Patch Changes

- 9c1fec9: Fix path alias resolution when `baseUrl` is present in tsconfig

## 0.5.1

### Patch Changes

- 06af3dd: Fix path resolution on Windows

## 0.5.0

### Minor Changes

- 1bb6c4b: Add new `no-ui-in-app` rule
- 7057543: Add new `typo-in-layer-name` rule

### Patch Changes

- b0dc51b: Add a Vue test case for insignificant-slice
- 8291fc7: Fix the alias resolution in referenced TS configs
- 9ce48b6: Relax the public API constraints on `shared/lib` and `shared/ui`

## 0.4.0

### Minor Changes

- 5e7fa93: Add no-segments-on-sliced-layers rule

### Patch Changes

- b1866e8: Add an exception for app layer to no-layer-public-api rule
- 4ed8d22: Make sure forbidden-imports rule checks files directly inside layers

## 0.3.0

### Minor Changes

- d6909c9: Add location information to the diagnostic and refactor the rules to supply it

## 0.2.0

### Minor Changes

- Add a new rule `import-locality`
- BREAKING: Stop exporting types from @feature-sliced/steiger-plugin, moving them to a private package @steiger/types instead. Later they will be exposed in the toolkit for building custom rules.
- Add a new rule `no-file-segments`
- Add a new rule `no-processes`

### Patch Changes

- Fix the rules not working on Windows
- Fix the `repetitive-naming` rule complaining about a single slice
- Fix the `public-api` rule demanding indexes on App
