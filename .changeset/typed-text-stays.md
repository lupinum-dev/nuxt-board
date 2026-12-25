---
'@lupinum/board-core': patch
'@lupinum/vue-board': patch
---

Fix typed text that disappeared when the board changed during text editing.

A command from elsewhere, for example an update from a server, no longer closes the open text editor. It still cancels an active drag or resize.
