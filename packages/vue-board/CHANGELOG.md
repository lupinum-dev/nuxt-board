# @lupinum/vue-board

## 1.0.0-beta.8

### Patch Changes

- [#113](https://github.com/lupinum-dev/nuxt-board/pull/113) [`9b87ee3`](https://github.com/lupinum-dev/nuxt-board/commit/9b87ee32c2474f1e08a75824be0cdc9a66e5f30b) Thanks [@Mat4m0](https://github.com/Mat4m0)! - Fix the text editor opening with old text when the node changed in the same update that started the edit.

- [#113](https://github.com/lupinum-dev/nuxt-board/pull/113) [`9b87ee3`](https://github.com/lupinum-dev/nuxt-board/commit/9b87ee32c2474f1e08a75824be0cdc9a66e5f30b) Thanks [@Mat4m0](https://github.com/Mat4m0)! - Fix the keyboard focus that left the board after you saved or canceled a text edit, deleted a card, or used the selection toolbar.

- [#113](https://github.com/lupinum-dev/nuxt-board/pull/113) [`9b87ee3`](https://github.com/lupinum-dev/nuxt-board/commit/9b87ee32c2474f1e08a75824be0cdc9a66e5f30b) Thanks [@Mat4m0](https://github.com/Mat4m0)! - Fix dragging a card with a finger: the browser stopped the drag when it started on the card's text.

- [#113](https://github.com/lupinum-dev/nuxt-board/pull/113) [`9b87ee3`](https://github.com/lupinum-dev/nuxt-board/commit/9b87ee32c2474f1e08a75824be0cdc9a66e5f30b) Thanks [@Mat4m0](https://github.com/Mat4m0)! - Fix typed text that disappeared when the board changed during text editing.
  
  A command from elsewhere, for example an update from a server, no longer closes the open text editor. It still cancels an active drag or resize.
- Updated dependencies [[`9b87ee3`](https://github.com/lupinum-dev/nuxt-board/commit/9b87ee32c2474f1e08a75824be0cdc9a66e5f30b), [`9b87ee3`](https://github.com/lupinum-dev/nuxt-board/commit/9b87ee32c2474f1e08a75824be0cdc9a66e5f30b), [`9b87ee3`](https://github.com/lupinum-dev/nuxt-board/commit/9b87ee32c2474f1e08a75824be0cdc9a66e5f30b), [`9b87ee3`](https://github.com/lupinum-dev/nuxt-board/commit/9b87ee32c2474f1e08a75824be0cdc9a66e5f30b)]:
  - @lupinum/board-core@1.0.0-beta.8

## 1.0.0-beta.7

### Minor Changes

- [#111](https://github.com/lupinum-dev/nuxt-board/pull/111) [`bd00726`](https://github.com/lupinum-dev/nuxt-board/commit/bd007265253b9f2bb71f1e13c2b9cccf9ff99f14) Thanks [@Mat4m0](https://github.com/Mat4m0)! - Add keyboard panning: with nothing selected, the arrow keys pan the board. A node or connection that gets the keyboard focus off-screen comes into view; before, the browser scrolled the board and pointer positions no longer matched.
  
  Fix two more keyboard problems. A selected node that you move off-screen keeps the focus. Enter on a button, link or field inside a custom text node works and no longer opens the text editor.

### Patch Changes

- [#105](https://github.com/lupinum-dev/nuxt-board/pull/105) [`a15a82b`](https://github.com/lupinum-dev/nuxt-board/commit/a15a82bbf5f7cdd315ae615e9a7de8b1fca27c79) Thanks [@Mat4m0](https://github.com/Mat4m0)! - Fix panning on large boards: it no longer re-renders every visible node on each frame.
- Updated dependencies [[`521987f`](https://github.com/lupinum-dev/nuxt-board/commit/521987f32eefe21965119c70485cb35b3332c925)]:
  - @lupinum/board-core@1.0.0-beta.7

## 1.0.0-beta.6

### Patch Changes

- [#80](https://github.com/lupinum-dev/nuxt-board/pull/80) [`334b6d5`](https://github.com/lupinum-dev/nuxt-board/commit/334b6d577ed6dd0bb2e7f13399636d056203114e) Thanks [@Mat4m0](https://github.com/Mat4m0)! - Change the packaged agent docs to every documentation page, indexed in `dist/agent/AGENTS.md`, and add an "Agent setup" section to each README.
  
  The `./agent-docs` export still resolves to `dist/agent/AGENTS.md`. Each package now also ships its `CHANGELOG.md`.
- Updated dependencies [[`334b6d5`](https://github.com/lupinum-dev/nuxt-board/commit/334b6d577ed6dd0bb2e7f13399636d056203114e)]:
  - @lupinum/board-core@1.0.0-beta.6
