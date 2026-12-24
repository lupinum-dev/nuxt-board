import { computed, type ComputedRef, type Ref } from 'vue'
import type {
  BoardEngine,
  BoardNode as BoardNodeState,
  Camera,
  NodeId,
  Point,
} from '@lupinum/board-core'

/** Level-of-detail mode used by `BoardRoot` node renderers. */
export type NodeLod = 'full' | 'simple' | 'hidden'
/** Node record annotated with the level-of-detail chosen for the current viewport. */
export type LodNode = BoardNodeState & { lod: NodeLod }

const NODE_HIDE_SCREEN_SIZE = 6
const NODE_SIMPLE_SCREEN_SIZE = 96

/** Inputs required to compute viewport culling and node LOD. */
interface UseLodCullingOptions {
  engine: BoardEngine
  nodes: Ref<ReadonlyMap<NodeId, BoardNodeState>>
  camera: Ref<Camera>
  selectionSet: Ref<ReadonlySet<NodeId>>
  viewportSize: Ref<Point>
  cullMargin: Ref<number>
}

function getNodeLod(
  node: BoardNodeState,
  zoom: number,
  selected: boolean,
): NodeLod {
  if (selected) return 'full'
  const screenSize = Math.max(node.width, node.height) * zoom
  if (screenSize < NODE_HIDE_SCREEN_SIZE) return 'hidden'
  if (screenSize < NODE_SIMPLE_SCREEN_SIZE) return 'simple'
  return 'full'
}

/**
 * Compute the nodes that should render along with the LOD chosen for each one.
 *
 * A camera change that shows the same nodes at the same LOD returns the same array,
 * so panning does not re-render the nodes.
 */
export function useLodCulling(
  options: UseLodCullingOptions,
): ComputedRef<LodNode[]> {
  const records = new WeakMap<BoardNodeState, LodNode>()

  function toLodNode(node: BoardNodeState, lod: NodeLod): LodNode {
    const known = records.get(node)
    if (known?.lod === lod) return known
    const record = { ...node, lod }
    records.set(node, record)
    return record
  }

  return computed<LodNode[]>((previous) => {
    const canCull =
      options.viewportSize.value.x > 0 && options.viewportSize.value.y > 0
    const bounds = canCull
      ? options.engine.getVisibleBounds(
          options.viewportSize.value.x,
          options.viewportSize.value.y,
        )
      : null
    const zoom = options.camera.value.z
    const sel = options.selectionSet.value
    const margin = options.cullMargin.value
    const result: LodNode[] = []
    for (const node of options.nodes.value.values()) {
      if (!node.visible) continue
      // The only selected node keeps its element off-screen: it can hold the focus.
      if (
        bounds &&
        !(sel.size === 1 && sel.has(node.id)) &&
        (node.x + node.width <= bounds.minX - margin ||
          node.x >= bounds.maxX + margin ||
          node.y + node.height <= bounds.minY - margin ||
          node.y >= bounds.maxY + margin)
      ) {
        continue
      }
      const lod = getNodeLod(node, zoom, sel.has(node.id))
      if (lod !== 'hidden') {
        result.push(toLodNode(node, lod))
      }
    }
    return previous?.length === result.length &&
      result.every((node, index) => node === previous[index])
      ? previous
      : result
  })
}
