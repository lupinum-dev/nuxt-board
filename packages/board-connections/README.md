<p align="center"><img src="https://raw.githubusercontent.com/lupinum-dev/nuxt-board/main/docs/public/app-icon.svg" width="128" alt="Nuxt Board icon"></p>

<h1 align="center">@lupinum/board-connections</h1>

<p align="center">Add typed edges, anchors, labels, routing, and connection rendering to a board.</p>

<p align="center">
  <a href="https://www.npmjs.com/package/@lupinum/board-connections"><img src="https://img.shields.io/npm/v/@lupinum/board-connections?label=npm" alt="npm version"></a>
  <a href="https://github.com/lupinum-dev/nuxt-board/actions/workflows/ci.yml"><img src="https://github.com/lupinum-dev/nuxt-board/actions/workflows/ci.yml/badge.svg" alt="CI status"></a>
  <a href="https://github.com/lupinum-dev/nuxt-board/blob/main/LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue.svg" alt="MIT license"></a>
</p>

> [!WARNING]
> This package has not reached a stable release. Review the changelog before each upgrade.

## Purpose

Use this plugin when nodes must connect to each other. The plugin owns connection state and provides a Vue SVG layer for rendering.

## Requirements

Install the same version of this package, `@lupinum/board-core`, and `@lupinum/vue-board`. The fixed-version release keeps the plugin ABI aligned.

## Installation

Use the `next` tag until 1.0, because `latest` still installs the old 0.1.0 release.

```bash
pnpm add @lupinum/board-connections@next @lupinum/board-core@next @lupinum/vue-board@next
```

## Quick start

```ts
import { connectionsPlugin } from '@lupinum/board-connections'
import { createBoardEngine } from '@lupinum/board-core'

const engine = createBoardEngine({ plugins: [connectionsPlugin()] })
const first = engine.createNode({ type: 'text', text: 'First' })
const second = engine.createNode({ type: 'text', x: 280, text: 'Second' })

engine.plugins.connections.createEdge({
  from: first.id,
  to: second.id,
  data: {},
})
```

Render `BoardConnectionLayer` below `BoardRoot`. It reads the board context and positions its SVG layer against the board root.

## Exports

The package exports the connections plugin and the Vue connection layer.

## Documentation

Read the [connections reference](https://nuxt-board.lupinum.com/docs/connections-reference).

## Agent setup

`@lupinum/board-connections` ships its documentation inside the package for coding
agents such as Claude Code, Codex and Cursor. The pages match the installed
version, so an agent does not follow the website for a different version.

To set it up, give your coding agent this task:

```text
Set up @lupinum/board-connections for coding agents as described under "Agent setup" in its README.
```

### Steps for the agent

1. Find `node_modules/@lupinum/board-connections/dist/agent/AGENTS.md`. Look in the
   directory of the project that depends on `@lupinum/board-connections` first, then
   in its parent directories up to the repository root (workspaces can hoist
   packages). Read it; it lists the documentation pages.
2. Add the section below to the project's agent instructions: `AGENTS.md`, or
   `CLAUDE.md` if the project has only that file. If it has neither, create
   `AGENTS.md`. Write the path relative to the repository root, through
   `node_modules/@lupinum/board-connections` (for example
   `apps/web/node_modules/@lupinum/board-connections/...` in a workspace). Never write
   a resolved path such as `node_modules/.pnpm/...`: it contains the version and
   breaks after an upgrade. If a section for `@lupinum/board-connections` already
   exists, leave it as it is.

   Use the path you found in place of the sample path:

   ```md
   ## @lupinum/board-connections

   Before you change code that uses @lupinum/board-connections, read
   `node_modules/@lupinum/board-connections/dist/agent/AGENTS.md` and the pages it
   lists. They document the installed version. Prefer them over what you
   remember about this package and over the website.
   ```

3. Do not copy the documentation into the project and do not install a skill.
   The section points into the installed package, so it stays correct after
   every upgrade or downgrade.

If the file does not exist, the installed version has no packaged
documentation. Read the package README and its TypeScript types instead.

## Support and security

Open a [GitHub issue](https://github.com/lupinum-dev/nuxt-board/issues) for bugs, or ask in the [Lupinum OSS Discord](https://discord.lupinum.com). Report vulnerabilities through the [private security process](https://github.com/lupinum-dev/nuxt-board/security/policy).

## License

This package uses the [MIT License](https://github.com/lupinum-dev/nuxt-board/blob/main/LICENSE).
