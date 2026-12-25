# @lupinum/board-core

## 1.0.0-beta.8

### Patch Changes

- [#113](https://github.com/lupinum-dev/nuxt-board/pull/113) [`9b87ee3`](https://github.com/lupinum-dev/nuxt-board/commit/9b87ee32c2474f1e08a75824be0cdc9a66e5f30b) Thanks [@Mat4m0](https://github.com/Mat4m0)! - Fix saved boards that could not load again.
  
  `createNode`, `updateNode` and `initialNodes` now reject a color that `loadDocument` rejects: one that is not a preset or a six-digit hex color. `updateNode` and `initialNodes` also reject a `text`, `file` or `url` that is not a string; `createNode` replaces it with an empty string, as before. Before, the board accepted the value, saved it, and the saved document failed to load. A color with CSS in it also reached the page during server rendering. A document to which another tool added nodes loads now: these nodes go on top.

- [#113](https://github.com/lupinum-dev/nuxt-board/pull/113) [`9b87ee3`](https://github.com/lupinum-dev/nuxt-board/commit/9b87ee32c2474f1e08a75824be0cdc9a66e5f30b) Thanks [@Mat4m0](https://github.com/Mat4m0)! - Fix paste with an empty board clipboard: it no longer clears the selection and the redo steps.

- [#113](https://github.com/lupinum-dev/nuxt-board/pull/113) [`9b87ee3`](https://github.com/lupinum-dev/nuxt-board/commit/9b87ee32c2474f1e08a75824be0cdc9a66e5f30b) Thanks [@Mat4m0](https://github.com/Mat4m0)! - Fix camera animations that ignored the reduced motion setting. The camera now moves to its target at once for users who ask for less motion.

- [#113](https://github.com/lupinum-dev/nuxt-board/pull/113) [`9b87ee3`](https://github.com/lupinum-dev/nuxt-board/commit/9b87ee32c2474f1e08a75824be0cdc9a66e5f30b) Thanks [@Mat4m0](https://github.com/Mat4m0)! - Fix typed text that disappeared when the board changed during text editing.
  
  A command from elsewhere, for example an update from a server, no longer closes the open text editor. It still cancels an active drag or resize.

## 1.0.0-beta.7

### Patch Changes

- [#104](https://github.com/lupinum-dev/nuxt-board/pull/104) [`521987f`](https://github.com/lupinum-dev/nuxt-board/commit/521987f32eefe21965119c70485cb35b3332c925) Thanks [@Mat4m0](https://github.com/Mat4m0)! - Fix undo after loading a document, lost connection anchor offsets, and undo steps from unchanged text edits.
  
  Loading a document with `mode: 'replace'` now clears undo and redo, and `mode: 'merge'` is one undoable step. Exported documents keep exact anchor offsets as `fromOffset` and `toOffset` under `x-lupinum-board`. Closing a text editor without a change keeps redo.

## 1.0.0-beta.6

### Patch Changes

- [#80](https://github.com/lupinum-dev/nuxt-board/pull/80) [`334b6d5`](https://github.com/lupinum-dev/nuxt-board/commit/334b6d577ed6dd0bb2e7f13399636d056203114e) Thanks [@Mat4m0](https://github.com/Mat4m0)! - Change the packaged agent docs to every documentation page, indexed in `dist/agent/AGENTS.md`, and add an "Agent setup" section to each README.
  
  The `./agent-docs` export still resolves to `dist/agent/AGENTS.md`. Each package now also ships its `CHANGELOG.md`.
