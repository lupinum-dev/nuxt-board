<script setup lang="ts">
import { ref, watch } from 'vue'
import type { Camera } from '@lupinum/board-core'
import { useBoardEngine } from '../useBoardEngine.js'

const { engine, $camera } = useBoardEngine()
const element = ref<HTMLElement | null>(null)

function toTransform({ x, y, z }: Camera): string {
  return `scale(${z}) translate(${x}px, ${y}px)`
}

// The render must not track the camera: it would render the slot, and so every node, on each
// frame. It reads the current camera from the engine, and this watcher writes the changes.
watch($camera, (camera) => {
  if (!element.value) return
  element.value.style.transform = toTransform(camera)
  element.value.style.setProperty('--board-zoom', String(camera.z))
})
</script>

<template>
  <div
    ref="element"
    class="board-viewport"
    :style="{
      transform: toTransform(engine.$camera.get()),
      '--board-zoom': engine.$camera.get().z,
    }"
  >
    <slot />
  </div>
</template>

<style scoped>
.board-viewport {
  position: absolute;
  inset: 0;
  transform-origin: 0 0;
  will-change: transform;
}
</style>
