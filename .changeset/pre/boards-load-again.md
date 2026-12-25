---
'@lupinum/board-core': patch
---

Fix saved boards that could not load again.

`createNode`, `updateNode` and `initialNodes` now reject a color that `loadDocument` rejects: one that is not a preset or a six-digit hex color. `updateNode` and `initialNodes` also reject a `text`, `file` or `url` that is not a string; `createNode` replaces it with an empty string, as before. Before, the board accepted the value, saved it, and the saved document failed to load. A color with CSS in it also reached the page during server rendering. A document to which another tool added nodes loads now: these nodes go on top.
