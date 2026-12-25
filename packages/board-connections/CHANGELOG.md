# @lupinum/board-connections

## 1.0.0-beta.8

### Patch Changes

- [#113](https://github.com/lupinum-dev/nuxt-board/pull/113) [`9b87ee3`](https://github.com/lupinum-dev/nuxt-board/commit/9b87ee32c2474f1e08a75824be0cdc9a66e5f30b) Thanks [@Mat4m0](https://github.com/Mat4m0)! - Fix Escape while you draw or reconnect a connection: it now cancels the drag. Before, the release still changed the board.
- Updated dependencies [[`9b87ee3`](https://github.com/lupinum-dev/nuxt-board/commit/9b87ee32c2474f1e08a75824be0cdc9a66e5f30b), [`9b87ee3`](https://github.com/lupinum-dev/nuxt-board/commit/9b87ee32c2474f1e08a75824be0cdc9a66e5f30b), [`9b87ee3`](https://github.com/lupinum-dev/nuxt-board/commit/9b87ee32c2474f1e08a75824be0cdc9a66e5f30b), [`9b87ee3`](https://github.com/lupinum-dev/nuxt-board/commit/9b87ee32c2474f1e08a75824be0cdc9a66e5f30b), [`9b87ee3`](https://github.com/lupinum-dev/nuxt-board/commit/9b87ee32c2474f1e08a75824be0cdc9a66e5f30b), [`9b87ee3`](https://github.com/lupinum-dev/nuxt-board/commit/9b87ee32c2474f1e08a75824be0cdc9a66e5f30b), [`9b87ee3`](https://github.com/lupinum-dev/nuxt-board/commit/9b87ee32c2474f1e08a75824be0cdc9a66e5f30b)]:
  - @lupinum/board-core@1.0.0-beta.8
  - @lupinum/vue-board@1.0.0-beta.8

## 1.0.0-beta.7

### Minor Changes

- [#111](https://github.com/lupinum-dev/nuxt-board/pull/111) [`bd00726`](https://github.com/lupinum-dev/nuxt-board/commit/bd007265253b9f2bb71f1e13c2b9cccf9ff99f14) Thanks [@Mat4m0](https://github.com/Mat4m0)! - Add keyboard access to connections. Tab reaches them as one stop, the arrow keys move between them, Enter edits the label and Delete removes the connection. Screen readers get the label and the two connected nodes.

- [#111](https://github.com/lupinum-dev/nuxt-board/pull/111) [`bd00726`](https://github.com/lupinum-dev/nuxt-board/commit/bd007265253b9f2bb71f1e13c2b9cccf9ff99f14) Thanks [@Mat4m0](https://github.com/Mat4m0)! - Add connection handles for touch and pen: tap a node, then drag one of its handles to another node. Handles used to appear only on mouse hover.

### Patch Changes

- [#111](https://github.com/lupinum-dev/nuxt-board/pull/111) [`bd00726`](https://github.com/lupinum-dev/nuxt-board/commit/bd007265253b9f2bb71f1e13c2b9cccf9ff99f14) Thanks [@Mat4m0](https://github.com/Mat4m0)! - Fix Delete after you draw or move a connection from a selected node: it removes only the connection. The node stayed selected and was deleted too.

- [#104](https://github.com/lupinum-dev/nuxt-board/pull/104) [`521987f`](https://github.com/lupinum-dev/nuxt-board/commit/521987f32eefe21965119c70485cb35b3332c925) Thanks [@Mat4m0](https://github.com/Mat4m0)! - Fix undo after loading a document, lost connection anchor offsets, and undo steps from unchanged text edits.
  
  Loading a document with `mode: 'replace'` now clears undo and redo, and `mode: 'merge'` is one undoable step. Exported documents keep exact anchor offsets as `fromOffset` and `toOffset` under `x-lupinum-board`. Closing a text editor without a change keeps redo.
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
