import { nextTick, type Ref } from 'vue'
import {
  CommandBlockedError,
  type BoardEngine,
  type BoardNode,
  type CanvasColor,
} from '@lupinum/board-core'
import { edgeEndsForDirectionality } from './directionality.js'
import { sameAnchor } from './layer-helpers.js'
import type { ConnectionNodeHandle } from './hit-testing.js'
import type {
  ConnectionDragState,
  CreateDragState,
  DragEnd,
  ReconnectDragState,
} from './controller.js'
import type {
  BoardEdge,
  ConnectionEndpointMode,
  ConnectionsApi,
  ConnectionsEventMap,
  CreateNodeForConnectionContext,
} from './types.js'

type ConnectionEngine = BoardEngine<
  { connections: ConnectionsApi },
  ConnectionsEventMap
>

interface ConnectionActionsState {
  hoveredEdgeId: Ref<string | null>
  hoveredNodeHandle: Ref<ConnectionNodeHandle | null>
  selectedEdgeId: Ref<string | null>
  editingEdgeId: Ref<string | null>
  labelDraft: Ref<string>
  openMenu: Ref<{ kind: 'color' | 'direction'; edgeId: string } | null>
}

interface ConnectionActionsDeps {
  getEngine(): ConnectionEngine
  getEntry(edgeId: string): { edge: BoardEdge } | undefined
  getRootElement(): HTMLElement | null
  getEndpointMode(): ConnectionEndpointMode
  createNodeForConnection():
    ((context: CreateNodeForConnectionContext) => BoardNode | null) | null
  state: ConnectionActionsState
}

function runConnectionCommand<T>(fn: () => T): T | undefined {
  try {
    return fn()
  } catch (error) {
    if (error instanceof CommandBlockedError) return undefined
    throw error
  }
}

/** Own edge editing and commit policy; the Vue layer only wires input/rendering. */
export function createConnectionActions(deps: ConnectionActionsDeps) {
  const state = deps.state

  /** Make a connection the only selected thing on the board. */
  function selectEdge(edgeId: string): void {
    if (state.editingEdgeId.value && state.editingEdgeId.value !== edgeId) {
      commitLabelEdit()
    }
    const engine = deps.getEngine()
    runConnectionCommand(() => engine.clearSelection())
    // A guard kept a node selected: Delete would remove both.
    if (engine.getSelection().length > 0) return
    state.selectedEdgeId.value = edgeId
    state.hoveredEdgeId.value = edgeId
    state.hoveredNodeHandle.value = null
  }

  function onEdgePointerDown(edgeId: string, event: PointerEvent): void {
    event.preventDefault()
    event.stopPropagation()
    selectEdge(edgeId)
  }

  function beginLabelEdit(edgeId: string): void {
    const entry = deps.getEntry(edgeId)
    if (!entry) return
    state.selectedEdgeId.value = edgeId
    state.hoveredEdgeId.value = edgeId
    state.editingEdgeId.value = edgeId
    state.labelDraft.value = entry.edge.label ?? ''
    nextTick(() => {
      const input =
        deps
          .getRootElement()
          ?.querySelector<HTMLInputElement>(
            `[data-connection-label-input="${edgeId}"]`,
          ) ?? null
      input?.focus()
      input?.select()
    })
  }

  function commitLabelEdit(): void {
    const id = state.editingEdgeId.value
    if (!id) return
    const entry = deps.getEntry(id)
    state.editingEdgeId.value = null
    if (!entry) return
    const next = state.labelDraft.value.trim()
    if (next === (entry.edge.label ?? '')) return
    runConnectionCommand(() =>
      deps.getEngine().plugins.connections.updateEdge(entry.edge.id, {
        label: next || undefined,
      }),
    )
  }

  function clearLabel(edgeId: string): void {
    const entry = deps.getEntry(edgeId)
    if (!entry?.edge.label) return
    if (state.editingEdgeId.value === edgeId) {
      state.editingEdgeId.value = null
    }
    runConnectionCommand(() =>
      deps.getEngine().plugins.connections.updateEdge(entry.edge.id, {
        label: undefined,
      }),
    )
  }

  function cancelLabelEdit(): void {
    state.editingEdgeId.value = null
    state.labelDraft.value = ''
  }

  function setDirectionality(
    edgeId: string,
    direction: 'none' | 'to' | 'both',
  ): void {
    const entry = deps.getEntry(edgeId)
    if (!entry) return
    const next = edgeEndsForDirectionality(
      direction === 'to' ? 'end' : direction,
    )
    runConnectionCommand(() =>
      deps.getEngine().plugins.connections.updateEdge(entry.edge.id, {
        fromEnd: next.fromEnd,
        toEnd: next.toEnd,
      }),
    )
    state.openMenu.value = null
  }

  function applyEdgeColor(
    edgeId: string,
    color: CanvasColor | undefined,
  ): void {
    const entry = deps.getEntry(edgeId)
    if (!entry) return
    runConnectionCommand(() =>
      deps.getEngine().plugins.connections.updateEdge(entry.edge.id, { color }),
    )
    state.openMenu.value = null
  }

  function resetEndpointAnchor(edgeId: string, end: DragEnd | 'both'): void {
    const entry = deps.getEntry(edgeId)
    if (!entry) return
    runConnectionCommand(() =>
      deps.getEngine().plugins.connections.updateEdge(entry.edge.id, {
        ...(end === 'from' || end === 'both' ? { fromAnchor: undefined } : {}),
        ...(end === 'to' || end === 'both' ? { toAnchor: undefined } : {}),
      }),
    )
  }

  function deleteEdge(edgeId: string): void {
    const entry = deps.getEntry(edgeId)
    if (!entry) return
    for (const ref of [
      state.editingEdgeId,
      state.selectedEdgeId,
      state.hoveredEdgeId,
    ]) {
      if (ref.value === edgeId) ref.value = null
    }
    if (state.openMenu.value?.edgeId === edgeId) state.openMenu.value = null
    runConnectionCommand(() =>
      deps.getEngine().plugins.connections.deleteEdge(entry.edge.id),
    )
  }

  function commitReconnect(active: ReconnectDragState): void {
    const entry = deps.getEntry(active.edgeId)
    if (!entry || !active.candidateNodeId) return
    const nodeId = active.candidateNodeId
    const connections = deps.getEngine().plugins.connections
    if (active.end === 'from') {
      if (
        entry.edge.from === nodeId &&
        sameAnchor(entry.edge.fromAnchor, active.candidateAnchor)
      ) {
        return
      }
      runConnectionCommand(() =>
        connections.updateEdge(entry.edge.id, {
          from: nodeId,
          fromAnchor: active.candidateAnchor ?? undefined,
        }),
      )
      return
    }
    if (
      entry.edge.to === nodeId &&
      sameAnchor(entry.edge.toAnchor, active.candidateAnchor)
    ) {
      return
    }
    runConnectionCommand(() =>
      connections.updateEdge(entry.edge.id, {
        to: nodeId,
        toAnchor: active.candidateAnchor ?? undefined,
      }),
    )
  }

  function commitCreate(active: CreateDragState): void {
    const engine = deps.getEngine()
    const sourceNode = engine.findNode(active.sourceNodeId)
    if (!sourceNode) return
    let created: BoardEdge | undefined
    const committed = runConnectionCommand(() => {
      engine.batch(() => {
        const targetNode = active.candidateNodeId
          ? engine.findNode(active.candidateNodeId)
          : deps.createNodeForConnection()?.({
              sourceNodeId: active.sourceNodeId,
              sourceSide: active.sourceSide,
              pointerWorld: { ...active.pointerWorld },
              candidateAnchor: active.candidateAnchor
                ? { ...active.candidateAnchor }
                : null,
            })
        if (!targetNode) return
        created = engine.plugins.connections.createEdge({
          from: sourceNode.id,
          to: targetNode.id,
          fromAnchor:
            deps.getEndpointMode() === 'manual'
              ? { side: active.sourceSide, offset: 0.5 }
              : undefined,
          toAnchor:
            deps.getEndpointMode() === 'manual' && active.candidateAnchor
              ? active.candidateAnchor
              : undefined,
          data: {},
        })
      })
      return true
    })
    if (!committed) return
    if (!created) return
    selectEdge(String(created.id))
  }

  function commitDrag(active: ConnectionDragState): void {
    if (active.mode === 'reconnect') commitReconnect(active)
    else commitCreate(active)
  }

  return {
    selectEdge,
    onEdgePointerDown,
    beginLabelEdit,
    commitLabelEdit,
    clearLabel,
    cancelLabelEdit,
    setDirectionality,
    applyEdgeColor,
    resetEndpointAnchor,
    deleteEdge,
    commitDrag,
  }
}
