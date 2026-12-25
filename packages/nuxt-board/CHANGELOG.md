# @lupinum/nuxt-board

## 1.0.0-beta.8

### Patch Changes

- [#113](https://github.com/lupinum-dev/nuxt-board/pull/113) [`9b87ee3`](https://github.com/lupinum-dev/nuxt-board/commit/9b87ee32c2474f1e08a75824be0cdc9a66e5f30b) Thanks [@Mat4m0](https://github.com/Mat4m0)! - Fix the board in Nuxt production builds: the server HTML had no scope ids, so cards had no position, background or toolbar style after the first page load.
  
  If you added the board packages to `build.transpile` yourself, you can remove them.
- Updated dependencies [[`9b87ee3`](https://github.com/lupinum-dev/nuxt-board/commit/9b87ee32c2474f1e08a75824be0cdc9a66e5f30b), [`9b87ee3`](https://github.com/lupinum-dev/nuxt-board/commit/9b87ee32c2474f1e08a75824be0cdc9a66e5f30b), [`9b87ee3`](https://github.com/lupinum-dev/nuxt-board/commit/9b87ee32c2474f1e08a75824be0cdc9a66e5f30b), [`9b87ee3`](https://github.com/lupinum-dev/nuxt-board/commit/9b87ee32c2474f1e08a75824be0cdc9a66e5f30b), [`9b87ee3`](https://github.com/lupinum-dev/nuxt-board/commit/9b87ee32c2474f1e08a75824be0cdc9a66e5f30b), [`9b87ee3`](https://github.com/lupinum-dev/nuxt-board/commit/9b87ee32c2474f1e08a75824be0cdc9a66e5f30b), [`9b87ee3`](https://github.com/lupinum-dev/nuxt-board/commit/9b87ee32c2474f1e08a75824be0cdc9a66e5f30b)]:
  - @lupinum/board-core@1.0.0-beta.8
  - @lupinum/vue-board@1.0.0-beta.8

## 1.0.0-beta.7

### Minor Changes

- [#108](https://github.com/lupinum-dev/nuxt-board/pull/108) [`0dffaa5`](https://github.com/lupinum-dev/nuxt-board/commit/0dffaa57f95c30078aa89ec8f65666deed7b97e8) Thanks [@Mat4m0](https://github.com/Mat4m0)! - Remove support for Nuxt 3 and add preview support for Nuxt 5.
  
  Nuxt 3 reached its end of life in July 2026. Migration: update your app to Nuxt 4, or keep using `@lupinum/vue-board` directly.

### Patch Changes

- [#107](https://github.com/lupinum-dev/nuxt-board/pull/107) [`9423e61`](https://github.com/lupinum-dev/nuxt-board/commit/9423e61ba154b98ebe20d8107f53885f39de4285) Thanks [@Mat4m0](https://github.com/Mat4m0)! - Change the `@nuxt/kit` dependency from an exact version to the range `^4.6.4`.
  
  Your app now shares one `@nuxt/kit` with Nuxt when their versions match, and gets fixes to it without a new release of this module.
- Updated dependencies [[`521987f`](https://github.com/lupinum-dev/nuxt-board/commit/521987f32eefe21965119c70485cb35b3332c925), [`bd00726`](https://github.com/lupinum-dev/nuxt-board/commit/bd007265253b9f2bb71f1e13c2b9cccf9ff99f14), [`a15a82b`](https://github.com/lupinum-dev/nuxt-board/commit/a15a82bbf5f7cdd315ae615e9a7de8b1fca27c79)]:
  - @lupinum/board-core@1.0.0-beta.7
  - @lupinum/vue-board@1.0.0-beta.7

## 1.0.0-beta.6

### Patch Changes

- [#80](https://github.com/lupinum-dev/nuxt-board/pull/80) [`334b6d5`](https://github.com/lupinum-dev/nuxt-board/commit/334b6d577ed6dd0bb2e7f13399636d056203114e) Thanks [@Mat4m0](https://github.com/Mat4m0)! - Change the packaged agent docs to every documentation page, indexed in `dist/agent/AGENTS.md`, and add an "Agent setup" section to each README.
  
  The `./agent-docs` export still resolves to `dist/agent/AGENTS.md`. Each package now also ships its `CHANGELOG.md`.
- Updated dependencies [[`334b6d5`](https://github.com/lupinum-dev/nuxt-board/commit/334b6d577ed6dd0bb2e7f13399636d056203114e)]:
  - @lupinum/board-core@1.0.0-beta.6
  - @lupinum/vue-board@1.0.0-beta.6
