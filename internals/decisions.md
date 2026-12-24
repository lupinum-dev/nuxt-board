# Decisions

A short, dated log of choices a future maintainer or agent might otherwise undo.
Add one line per decision: `Dn (YYYY-MM-DD): decision — why.` Replace a line
when a decision changes; git keeps the history.

- D1 (2026-10-06): Adopt the Lupinum OSS `library-monorepo` starter (lupinum-oss 9841872) and drop the repository's own release, publish, preview, provenance and dependency-policy tooling — every Lupinum repository shares one release, security and CI setup, so fixes to the standard apply everywhere.
- D2 (2026-10-06): CI runs three suites beyond the starter's matrix, and `ci` needs all of them: the `build` task also installs the packed tarballs into Vue, Nuxt 4.0 and Nuxt 5 alpha consumers (`pnpm test:packed`), `test (Node 20.19)` covers the lowest Node version the packages support, and `e2e (macOS)` runs Playwright with screenshot baselines that are rendered on macOS — each guards behavior users rely on that unit tests do not reach.
- D3 (2026-10-06): Stay on the `beta` prerelease line until 1.0.0 — the line started as `beta` before the standard chose `next`; switching would break the version sequence. The prerelease after 1.0.0 uses `next`.
- D4 (2026-10-06): The packages depend on each other with `workspace:*`, so each published package pins the exact sibling version — the five packages are one fixed group and are only tested together.
- D5 (2026-10-06): Keep the docs sections (evaluate, start building, understand the system, build features, solutions, reference, project) for now — the pages and their URLs are linked from READMEs and package agent docs; regrouping them into Start, Guides, Reference and Help (DOC-04, advice) is a separate change.
- D6 (2026-12-24): `@lupinum/nuxt-board` depends on a range of `@nuxt/kit`, not on an exact version — an exact pin installs a second copy next to the app's Nuxt and keeps security fixes out until the next release. Development tools and `nuxt` itself stay pinned.
- D7 (2026-12-24): `@lupinum/nuxt-board` supports Nuxt 4, accepts Nuxt 5 as a preview, and no longer accepts Nuxt 3 — Nuxt 3 reached end of life on 2026-07-31 and gets no security fixes. CI tests Nuxt 4.0.0 and one pinned Nuxt 5 alpha, moved by hand: a range without a test is a guess, and an unpinned alpha breaks CI without a change of ours. The Vue packages do not depend on Nuxt.
