---
title: Build the board your product actually needs.
description: Predictable commands, custom node rendering, JSON Canvas persistence, and focused packages for connections and history.
install: pnpm add @lupinum/board-core@next @lupinum/vue-board@next
links:
  - label: Build your first board
    href: $docs.your-first-board
  - label: Understand the system
    href: $docs.how-nuxt-board-works
features:
  - icon: lucide:square-terminal
    title: Command-driven core
    description: Transactions, guards, events, and history operate on one explicit document model.
    href: $docs.the-engine
  - icon: lucide:panel-top
    title: Rendering stays yours
    description: Use the built-in renderer or provide custom node visuals without forking the engine.
    href: $docs.custom-node-renderers
  - icon: lucide:network
    title: Composable features
    description: Connections, minimap, history, persistence, and Nuxt integration remain focused packages.
    href: $docs.packages-and-plugins
---

```vue
<script setup lang="ts">
import { createBoardEngine } from '@lupinum/board-core'
import { BoardRoot } from '@lupinum/vue-board'
import '@lupinum/vue-board/style.css'

const engine = createBoardEngine({ grid: { size: 20, snap: true } })

engine.createNode({
  type: 'text',
  x: 80,
  y: 80,
  width: 260,
  height: 140,
  text: 'Drag and resize me.',
})
</script>

<template>
  <BoardRoot :engine="engine" style="height: 100vh" />
</template>
```
