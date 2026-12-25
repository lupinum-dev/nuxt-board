---
'@lupinum/board-core': patch
---

Fix saved boards that could not load again.

`createNode`, `updateNode` and `initialNodes` now reject what `loadDocument` rejects: a color that is not a preset or a six-digit hex color, and a `text`, `file` or `url` that is not a string. Before, the board accepted the value, saved it, and the saved document failed to load. A color with CSS in it also reached the page during server rendering. A document to which another tool added nodes loads now: these nodes go on top.
