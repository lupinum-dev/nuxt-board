# @lupinum/board-core

## 1.0.0-beta.7

### Patch Changes

- [#104](https://github.com/lupinum-dev/nuxt-board/pull/104) [`521987f`](https://github.com/lupinum-dev/nuxt-board/commit/521987f32eefe21965119c70485cb35b3332c925) Thanks [@Mat4m0](https://github.com/Mat4m0)! - Fix undo after loading a document, lost connection anchor offsets, and undo steps from unchanged text edits.
  
  Loading a document with `mode: 'replace'` now clears undo and redo, and `mode: 'merge'` is one undoable step. Exported documents keep exact anchor offsets as `fromOffset` and `toOffset` under `x-lupinum-board`. Closing a text editor without a change keeps redo.

## 1.0.0-beta.6

### Patch Changes

- [#80](https://github.com/lupinum-dev/nuxt-board/pull/80) [`334b6d5`](https://github.com/lupinum-dev/nuxt-board/commit/334b6d577ed6dd0bb2e7f13399636d056203114e) Thanks [@Mat4m0](https://github.com/Mat4m0)! - Change the packaged agent docs to every documentation page, indexed in `dist/agent/AGENTS.md`, and add an "Agent setup" section to each README.
  
  The `./agent-docs` export still resolves to `dist/agent/AGENTS.md`. Each package now also ships its `CHANGELOG.md`.
