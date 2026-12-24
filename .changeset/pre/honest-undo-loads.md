---
'@lupinum/board-core': patch
'@lupinum/board-history': patch
'@lupinum/board-connections': patch
---

Fix undo after loading a document, lost connection anchor offsets, and undo steps from unchanged text edits.

Loading a document with `mode: 'replace'` now clears undo and redo, and `mode: 'merge'` is one undoable step. Exported documents keep exact anchor offsets as `fromOffset` and `toOffset` under `x-lupinum-board`. Closing a text editor without a change keeps redo.
