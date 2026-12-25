---
'@lupinum/nuxt-board': patch
---

Fix the board in Nuxt production builds: the server HTML had no scope ids, so cards had no position, background or toolbar style after the first page load.

If you added the board packages to `build.transpile` yourself, you can remove them.
