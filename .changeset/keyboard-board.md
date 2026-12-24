---
'@lupinum/vue-board': minor
---

Add keyboard panning: with nothing selected, the arrow keys pan the board. A node or connection that gets the keyboard focus off-screen comes into view; before, the browser scrolled the board and pointer positions no longer matched.

Fix two more keyboard problems. A selected node that you move off-screen keeps the focus. Enter on a button, link or field inside a custom text node works and no longer opens the text editor.
