import { defineComponent } from 'vue'

/**
 * Renders its slot in a separate render effect. State that the slot reads, such as the camera,
 * then re-renders only this slot and not the component that contains it.
 */
export default defineComponent({
  name: 'BoardRenderBoundary',
  setup(_, { slots }) {
    return () => slots.default?.()
  },
})
