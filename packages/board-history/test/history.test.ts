import { describe, expect, it } from 'vitest'
import {
  BoardConflictError,
  CommandBlockedError,
  createBoardEngine,
} from '@lupinum/board-core'
import {
  defineInternalBoardPlugin,
  getBoardInteractionAdapter,
  type InternalBoardCommit,
  type InternalHistoryRoot,
} from '@lupinum/board-core/internal'
import { connectionsPlugin } from '@lupinum/board-connections'
import { historyPlugin } from '../src'

describe('history plugin', () => {
  it.each(['undo', 'redo'] as const)(
    'preserves a guard-blocked %s frame',
    (operation) => {
      const engine = createBoardEngine({ plugins: [historyPlugin()] })
      engine.createNode({ text: 'original' })
      if (operation === 'redo') engine.plugins.history.undo()
      const document = engine.exportDocument()
      const history = engine.plugins.history.getState()
      const offGuard = engine.addCommandGuard(({ name }) =>
        name === 'history:restore' ? 'blocked' : true,
      )
      expect(() => engine.plugins.history[operation]()).toThrow(
        CommandBlockedError,
      )
      expect(engine.exportDocument()).toEqual(document)
      expect(engine.plugins.history.getState()).toEqual(history)
      offGuard()
      engine.plugins.history[operation]()
      expect(engine.plugins.history.getState()).toMatchObject(
        operation === 'undo'
          ? { undoDepth: 0, redoDepth: 1 }
          : { undoDepth: 1, redoDepth: 0 },
      )
      engine.destroy()
    },
  )

  it('preserves replay after projector preparation rejects the restored root', () => {
    const reject = defineInternalBoardPlugin({
      name: 'reject-replay',
      install(context) {
        return context.projectCommit((commit) => {
          if (commit.label === 'history:restore')
            throw new Error('rejected root')
          return () => undefined
        })
      },
    })
    const engine = createBoardEngine({ plugins: [historyPlugin(), reject] })
    engine.createNode({ text: 'original' })
    const document = engine.exportDocument()
    const history = engine.plugins.history.getState()
    expect(() => engine.plugins.history.undo()).toThrow('rejected root')
    expect(engine.exportDocument()).toEqual(document)
    expect(engine.plugins.history.getState()).toEqual(history)
    engine.destroy()
  })

  it('moves equal-root undo and redo frames exactly once', () => {
    let recorded: InternalBoardCommit | undefined
    let restore: ((root: InternalHistoryRoot) => void) | undefined
    const probe = defineInternalBoardPlugin({
      name: 'root-probe',
      install(context) {
        restore = (root) => context.restoreHistoryRoot(root)
        return context.projectCommit((commit) => () => {
          if (commit.metadata.history === 'record') recorded = commit
        })
      },
    })
    const engine = createBoardEngine({ plugins: [historyPlugin(), probe] })
    engine.createNode({ text: 'original' })
    if (!recorded || !restore) throw new Error('Missing committed root')
    restore(recorded.before)
    engine.plugins.history.undo()
    expect(engine.plugins.history.getState()).toMatchObject({
      undoDepth: 0,
      redoDepth: 1,
    })
    restore(recorded.after)
    engine.plugins.history.redo()
    expect(engine.plugins.history.getState()).toMatchObject({
      undoDepth: 1,
      redoDepth: 0,
    })
    engine.destroy()
  })

  it.each(['subscriber', 'event'] as const)(
    'invalidates redo when a reentrant %s creates a new branch',
    (listener) => {
      const engine = createBoardEngine({ plugins: [historyPlugin()] })
      engine.createNode({ text: 'original' })
      let edited = false
      const edit = () => {
        if (edited || engine.getState().nodes.size !== 0) return
        edited = true
        expect(engine.plugins.history.getState()).toMatchObject({
          undoDepth: 0,
          redoDepth: 1,
        })
        engine.createNode({ text: 'new branch' })
      }
      if (listener === 'subscriber') engine.$nodes.subscribe(edit)
      else engine.on('history:undo', edit)
      engine.plugins.history.undo()
      expect(edited).toBe(true)
      expect(engine.plugins.history.getState()).toMatchObject({
        undoDepth: 1,
        redoDepth: 0,
      })
      engine.plugins.history.redo()
      expect(
        [...engine.getState().nodes.values()].map((node) => node.text),
      ).toEqual(['new branch'])
      engine.destroy()
    },
  )

  it('rejects replay within a batch without losing frames or partial edits', () => {
    const engine = createBoardEngine({ plugins: [historyPlugin()] })
    engine.createNode({ text: 'original' })
    const document = engine.exportDocument()
    const history = engine.plugins.history.getState()
    expect(() =>
      engine.batch(() => {
        engine.createNode({ text: 'partial' })
        engine.plugins.history.undo()
      }),
    ).toThrow(BoardConflictError)
    expect(engine.exportDocument()).toEqual(document)
    expect(engine.plugins.history.getState()).toEqual(history)
    engine.batch(() => {
      expect(() => engine.plugins.history.undo()).toThrow(BoardConflictError)
      engine.createNode({ text: 'accepted' })
    })
    expect(engine.plugins.history.getState().undoDepth).toBe(2)
    engine.plugins.history.undo()
    expect(engine.exportDocument()).toEqual(document)
    engine.destroy()
  })

  it('keeps the committed history frame when a later commit effect fails', () => {
    const failures: string[] = []
    const failing = defineInternalBoardPlugin({
      name: 'failing-effect',
      install(engine) {
        return engine.projectCommit(() => () => {
          throw new Error('effect failed')
        })
      },
    })
    const engine = createBoardEngine({
      plugins: [historyPlugin(), failing],
      onUnhandledError(_error, context) {
        if (context.source === 'commit-effect') failures.push(context.commit)
      },
    })

    engine.createNode({ text: 'Committed' })

    expect(engine.getState().nodes.size).toBe(1)
    expect(engine.plugins.history.getState()).toMatchObject({
      undoDepth: 1,
      current: 'createNode',
    })
    expect(failures).toEqual(['createNode'])
    engine.plugins.history.undo()
    expect(engine.getState().nodes.size).toBe(0)
    expect(engine.plugins.history.getState()).toMatchObject({
      undoDepth: 0,
      redoDepth: 1,
    })
    engine.plugins.history.redo()
    expect(engine.plugins.history.getState()).toMatchObject({
      undoDepth: 1,
      redoDepth: 0,
    })
    expect(failures).toEqual([
      'createNode',
      'history:restore',
      'history:restore',
    ])
    engine.destroy()
  })

  it('does not let camera animation absorb concurrent document history', async () => {
    const engine = createBoardEngine({ plugins: [historyPlugin()] })
    const animation = engine.zoomTo(2, true)
    engine.createNode({ type: 'text', text: 'during animation' })

    expect(engine.plugins.history.getState().undoDepth).toBe(1)
    engine.plugins.history.undo()
    expect(engine.getState().nodes.size).toBe(0)

    engine.destroy()
    await animation
  })

  it('records one frame for successful nested batches', () => {
    const engine = createBoardEngine({ plugins: [historyPlugin()] })

    engine.batch(() => {
      engine.createNode({ type: 'text', text: 'outer' })
      engine.batch(() => {
        engine.createNode({ type: 'text', text: 'inner' })
      })
    })

    expect(engine.plugins.history.getState().undoDepth).toBe(1)
    engine.plugins.history.undo()
    expect(engine.getState().nodes.size).toBe(0)
    expect(engine.plugins.history.canUndo()).toBe(false)
  })

  it('records commands after cancelling a preview from the restored session root', () => {
    const engine = createBoardEngine({
      grid: { snap: false },
      plugins: [historyPlugin()],
    })
    const previous = engine.createNode({
      type: 'text',
      x: 400,
      y: 400,
      text: 'Previous',
    })
    const previewed = engine.createNode({
      type: 'text',
      x: 20,
      y: 20,
      text: 'Before',
    })
    engine.select(previous.id)
    engine.plugins.history.clear()
    const interaction = getBoardInteractionAdapter(engine)
    interaction.beginBoxSelect(1, { x: 0, y: 0 })
    interaction.updatePointer(1, { x: 300, y: 200 })
    expect(engine.getSelection()).toEqual([previewed.id])

    engine.updateNode(previewed.id, { text: 'After' })

    expect(engine.getSelection()).toEqual([previous.id])
    engine.plugins.history.undo()
    expect(engine.getSelection()).toEqual([previous.id])
    expect(engine.getNode(previewed.id)).toMatchObject({ text: 'Before' })
  })

  it('finalizes history before reentrant public listeners run commands', () => {
    const engine = createBoardEngine({ plugins: [historyPlugin()] })
    engine.on('node:created', (node) => {
      if (node.text === 'first') {
        engine.createNode({ type: 'text', text: 'second' })
      }
    })

    engine.createNode({ type: 'text', text: 'first' })
    expect(engine.plugins.history.getState().undoDepth).toBe(2)

    engine.plugins.history.undo()
    expect(
      [...engine.getState().nodes.values()].map((node) => node.text),
    ).toEqual(['first'])
    engine.plugins.history.undo()
    expect(engine.getState().nodes.size).toBe(0)
  })

  it('finalizes history before reentrant subscribers run commands', () => {
    const engine = createBoardEngine({ plugins: [historyPlugin()] })
    let createdSecond = false
    engine.$nodes.subscribe((nodes) => {
      if (
        !createdSecond &&
        [...nodes.values()].some(
          (node) => node.type === 'text' && node.text === 'first',
        )
      ) {
        createdSecond = true
        engine.createNode({ type: 'text', text: 'second' })
      }
    })

    engine.createNode({ type: 'text', text: 'first' })
    expect(engine.plugins.history.getState().undoDepth).toBe(2)

    engine.plugins.history.undo()
    expect(
      [...engine.getState().nodes.values()].map((node) => node.text),
    ).toEqual(['first'])
    engine.plugins.history.undo()
    expect(engine.getState().nodes.size).toBe(0)
  })

  it('does not record plugin hydration from the initial document', () => {
    const engine = createBoardEngine({
      initialDocument: {
        nodes: [
          {
            id: 'a',
            type: 'text',
            x: 0,
            y: 0,
            width: 100,
            height: 80,
            text: 'a',
          },
          {
            id: 'b',
            type: 'text',
            x: 200,
            y: 0,
            width: 100,
            height: 80,
            text: 'b',
          },
        ],
        edges: [{ id: 'edge', fromNode: 'a', toNode: 'b' }],
      },
      plugins: [historyPlugin(), connectionsPlugin()],
    })

    expect(engine.plugins.connections.getEdges()).toHaveLength(1)
    expect(engine.plugins.history.canUndo()).toBe(false)
  })

  it('makes plugin reads terminal after destruction', () => {
    const engine = createBoardEngine({
      plugins: [historyPlugin(), connectionsPlugin()],
    })
    engine.destroy()

    expect(() => engine.getSelection()).toThrow(/destroyed/)
    expect(() => engine.plugins.history.getState()).toThrow(/destroyed/)
    expect(() => engine.plugins.history.canUndo()).toThrow(/destroyed/)
    expect(() => engine.plugins.connections.getEdges()).toThrow(/destroyed/)
    expect(() => engine.plugins.connections.getConfig()).toThrow(/destroyed/)
  })

  it('does not record guard-blocked commands', () => {
    const engine = createBoardEngine({
      plugins: [historyPlugin()],
    })
    engine.addCommandGuard(({ name }) =>
      name === 'createNode' ? 'Board is read-only.' : true,
    )

    expect(() =>
      engine.createNode({
        type: 'text',
        text: 'blocked',
      }),
    ).toThrow(CommandBlockedError)

    expect(engine.getState().nodes.size).toBe(0)
    expect(engine.plugins.history.getState()).toEqual({
      undoDepth: 0,
      redoDepth: 0,
      current: null,
    })
  })

  it('undoes and redoes node deletion', () => {
    const engine = createBoardEngine({
      plugins: [historyPlugin()],
    })

    const node = engine.createNode({
      type: 'text',
      x: 0,
      y: 0,
      text: 'Before',
    })
    engine.select(node.id)
    engine.deleteSelected()
    expect(engine.getState().nodes.size).toBe(0)

    expect(engine.plugins.history.undo).toBeDefined()
    engine.plugins.history.undo()
    expect(engine.getState().nodes.size).toBe(1)

    engine.plugins.history.redo()
    expect(engine.getState().nodes.size).toBe(0)
  })

  it('emits public event payloads without replay actions', () => {
    const engine = createBoardEngine({
      plugins: [historyPlugin()],
    })
    const payloads: unknown[] = []

    engine.on('history:push', (entry) => payloads.push(entry))
    engine.on('history:undo', (entry) => payloads.push(entry))
    engine.on('history:redo', (entry) => payloads.push(entry))

    engine.createNode({
      type: 'text',
      text: 'Event payload',
    })
    engine.plugins.history.undo()
    engine.plugins.history.redo()

    expect(payloads).toHaveLength(3)
    for (const payload of payloads) {
      expect(payload).toMatchObject({
        label: expect.any(String),
        timestamp: expect.any(Number),
      })
      expect(Object.hasOwn(payload as object, 'actions')).toBe(false)
    }
  })

  it('excludes camera commands and records an interaction commit', () => {
    const engine = createBoardEngine({
      plugins: [historyPlugin()],
    })

    const node = engine.createNode({
      type: 'text',
      x: 0,
      y: 0,
      text: 'Node',
    })
    engine.plugins.history.clear()
    engine.panBy(100, 40)
    expect(engine.plugins.history.getState().undoDepth).toBe(0)

    getBoardInteractionAdapter(engine).beginNodeDrag(node.id, 1, { x: 0, y: 0 })
    getBoardInteractionAdapter(engine).updatePointer(1, { x: 40, y: 0 })
    getBoardInteractionAdapter(engine).updatePointer(1, { x: 80, y: 0 })
    getBoardInteractionAdapter(engine).endInteraction(1)

    expect(engine.plugins.history.canUndo()).toBe(true)
    engine.plugins.history.undo()
    expect(engine.getState().nodes.get(node.id)).toMatchObject({ x: 0, y: 0 })
  })

  it('records commits synchronously without pending timers', () => {
    const engine = createBoardEngine({
      plugins: [historyPlugin()],
    })

    engine.createNode({
      type: 'text',
      x: 0,
      y: 0,
      text: 'Pending',
    })

    expect(engine.plugins.history.getState()).toEqual({
      undoDepth: 1,
      redoDepth: 0,
      current: 'createNode',
    })
    expect(engine.plugins.history.canUndo()).toBe(true)
    expect(engine.plugins.history.canRedo()).toBe(false)
    expect(engine.plugins.history.getState()).toEqual({
      undoDepth: 1,
      redoDepth: 0,
      current: 'createNode',
    })
  })

  it('undoes and redoes text edits from the built-in editor flow', () => {
    const engine = createBoardEngine({
      plugins: [historyPlugin()],
    })
    const node = engine.createNode({
      type: 'text',
      x: 0,
      y: 0,
      text: 'Before',
    })
    engine.plugins.history.clear()

    engine.beginTextEdit(node.id)
    engine.commitTextEdit(node.id, 'After')

    expect(engine.findNode(node.id)?.text).toBe('After')
    expect(engine.plugins.history.canUndo()).toBe(true)

    engine.plugins.history.undo()
    expect(engine.findNode(node.id)?.text).toBe('Before')

    engine.plugins.history.redo()
    expect(engine.findNode(node.id)?.text).toBe('After')
  })

  it('coalesces interactive resize updates into an undoable change', () => {
    const engine = createBoardEngine({
      grid: { snap: false },
      plugins: [historyPlugin()],
    })
    const node = engine.createNode({
      type: 'text',
      x: 0,
      y: 0,
      width: 120,
      height: 80,
      text: 'Node',
    })
    engine.plugins.history.clear()

    getBoardInteractionAdapter(engine).beginResize(node.id, 'se', 1, {
      x: 120,
      y: 80,
    })
    getBoardInteractionAdapter(engine).updatePointer(1, { x: 160, y: 110 })
    getBoardInteractionAdapter(engine).updatePointer(1, { x: 180, y: 120 })
    getBoardInteractionAdapter(engine).endInteraction(1)

    expect(engine.findNode(node.id)).toMatchObject({ width: 180, height: 120 })
    expect(engine.plugins.history.getState().undoDepth).toBe(1)

    engine.plugins.history.undo()
    expect(engine.findNode(node.id)).toMatchObject({ width: 120, height: 80 })

    engine.plugins.history.redo()
    expect(engine.findNode(node.id)).toMatchObject({ width: 180, height: 120 })
  })

  it('undoes and redoes multi-node drag updates', () => {
    const engine = createBoardEngine({
      grid: { snap: false },
      plugins: [historyPlugin()],
    })
    const first = engine.createNode({
      type: 'text',
      x: 0,
      y: 0,
      text: 'First',
    })
    const second = engine.createNode({
      type: 'text',
      x: 100,
      y: 50,
      text: 'Second',
    })
    engine.plugins.history.clear()

    engine.select([first.id, second.id])
    getBoardInteractionAdapter(engine).beginNodeDrag(first.id, 1, {
      x: 0,
      y: 0,
    })
    getBoardInteractionAdapter(engine).updatePointer(1, { x: 50, y: 20 })
    getBoardInteractionAdapter(engine).endInteraction(1)

    expect(engine.findNode(first.id)).toMatchObject({ x: 50, y: 20 })
    expect(engine.findNode(second.id)).toMatchObject({ x: 150, y: 70 })
    expect(engine.plugins.history.getState().undoDepth).toBe(1)

    engine.plugins.history.undo()
    expect(engine.findNode(first.id)).toMatchObject({ x: 0, y: 0 })
    expect(engine.findNode(second.id)).toMatchObject({ x: 100, y: 50 })

    engine.plugins.history.redo()
    expect(engine.findNode(first.id)).toMatchObject({ x: 50, y: 20 })
    expect(engine.findNode(second.id)).toMatchObject({ x: 150, y: 70 })
  })

  it('restores connection plugin state during undo and redo', () => {
    const engine = createBoardEngine({
      plugins: [connectionsPlugin(), historyPlugin()],
    })

    const first = engine.createNode({
      type: 'text',
      x: 0,
      y: 0,
      text: 'Node',
    })
    const second = engine.createNode({
      type: 'text',
      x: 200,
      y: 0,
      text: 'Node',
    })
    engine.plugins.history.clear()

    const edge = engine.plugins.connections.createEdge({
      from: first.id,
      to: second.id,
      label: 'A->B',
      fromEnd: 'arrow',
      color: '#111827',
      data: {},
    })
    expect(edge).toBeDefined()

    engine.deleteNode(first.id)
    expect(engine.plugins.connections.getEdges()).toHaveLength(0)

    engine.plugins.history.undo()
    expect(engine.getState().nodes.size).toBe(2)
    expect(engine.plugins.connections.getEdges()).toHaveLength(1)
    expect(engine.plugins.connections.getEdges()[0]).toMatchObject({
      label: 'A->B',
      fromEnd: 'arrow',
      color: '#111827',
    })

    engine.plugins.history.redo()
    expect(engine.plugins.connections.getEdges()).toHaveLength(0)
  })

  it('restores dependent nodes before replaying connection creations on undo', () => {
    const engine = createBoardEngine({
      plugins: [connectionsPlugin(), historyPlugin()],
    })

    const first = engine.createNode({
      type: 'text',
      x: 0,
      y: 0,
      text: 'Node',
    })
    const second = engine.createNode({
      type: 'text',
      x: 200,
      y: 0,
      text: 'Node',
    })
    engine.plugins.connections.createEdge({
      from: first.id,
      to: second.id,
      data: {},
    })
    engine.plugins.history.clear()

    engine.deleteNode(first.id)

    const endpointChecks: boolean[] = []
    const off = engine.on('edge:created', (edge) => {
      endpointChecks.push(engine.hasNode(edge.from) && engine.hasNode(edge.to))
    })
    engine.plugins.history.undo()
    off()

    expect(endpointChecks).toEqual([true])
  })

  it('undoes and redoes group deletion with child connection edges intact', () => {
    const engine = createBoardEngine({
      grid: { snap: false },
      plugins: [connectionsPlugin(), historyPlugin()],
    })
    const group = engine.createNode({
      type: 'group',
      x: 0,
      y: 0,
      width: 300,
      height: 220,
      select: false,
    })
    const child = engine.createNode({
      type: 'text',
      x: 40,
      y: 40,
      width: 100,
      height: 60,
      parentId: group.id,
      text: 'Child',
      select: false,
    })
    const outside = engine.createNode({
      type: 'text',
      x: 420,
      y: 60,
      width: 100,
      height: 60,
      text: 'Outside',
      select: false,
    })
    const edge = engine.plugins.connections.createEdge({
      from: child.id,
      to: outside.id,
      label: 'child edge',
      data: { kind: 'group-delete' },
    })
    engine.plugins.history.clear()

    engine.select(group.id)
    engine.deleteSelected()

    expect(engine.hasNode(group.id)).toBe(false)
    expect(engine.hasNode(child.id)).toBe(false)
    expect(engine.plugins.connections.getEdges()).toHaveLength(0)

    engine.plugins.history.undo()
    expect(engine.getNode(child.id).parentId).toBe(group.id)
    expect(engine.plugins.connections.getEdge(edge.id)).toMatchObject({
      from: child.id,
      to: outside.id,
      label: 'child edge',
      data: { kind: 'group-delete' },
    })

    engine.plugins.history.redo()
    expect(engine.hasNode(group.id)).toBe(false)
    expect(engine.hasNode(child.id)).toBe(false)
    expect(engine.plugins.connections.getEdges()).toHaveLength(0)
  })

  it('restores nextZIndex during undo and redo', () => {
    const engine = createBoardEngine({
      plugins: [historyPlugin()],
    })

    engine.plugins.history.clear()
    const nextZIndex = () =>
      engine.exportDocument()['x-lupinum-board']?.nextZIndex ?? 1
    const before = nextZIndex()
    const created = engine.createNode({ type: 'text', x: 0, y: 0, text: '' })

    expect(nextZIndex()).toBe(before + 1)

    engine.plugins.history.undo()
    expect(engine.hasNode(created.id)).toBe(false)
    expect(nextZIndex()).toBe(before)

    engine.plugins.history.redo()
    expect(engine.hasNode(created.id)).toBe(true)
    expect(nextZIndex()).toBe(before + 1)
  })

  it('does not record board replacement imports in history', () => {
    const engine = createBoardEngine({
      plugins: [historyPlugin()],
    })
    const existing = engine.createNode({
      type: 'text',
      x: 0,
      y: 0,
      text: 'Node',
    })
    engine.plugins.history.clear()

    engine.loadDocument(
      {
        nodes: [
          {
            id: existing.id,
            type: 'text',
            x: existing.x,
            y: existing.y,
            width: existing.width,
            height: existing.height,
            text: 'Imported',
          },
        ],
        'x-lupinum-board': {
          selection: [existing.id],
        },
      },
      { mode: 'replace' },
    )

    expect(engine.plugins.history.canUndo()).toBe(false)
    expect(engine.getState().nodes.size).toBe(1)
    expect(engine.getState().nodes.get(existing.id)?.text).toBe('Imported')
  })

  it.each([
    ['directly', false],
    ['inside a batch', true],
  ])(
    'cannot undo back to the previous document after a load %s',
    (_, batched) => {
      const engine = createBoardEngine({ plugins: [historyPlugin()] })
      engine.createNode({ type: 'text', text: 'A1' })
      engine.createNode({ type: 'text', text: 'A2' })
      engine.plugins.history.undo()
      let clears = 0
      engine.on('history:clear', () => clears++)

      const documentB = {
        nodes: [
          {
            id: 'b',
            type: 'text',
            x: 0,
            y: 0,
            width: 120,
            height: 80,
            text: 'B',
          },
        ],
      }
      const load = () => engine.loadDocument(documentB, { mode: 'replace' })
      if (batched) engine.batch(load)
      else load()

      expect(clears).toBe(1)
      expect(engine.plugins.history.getState()).toEqual({
        undoDepth: 0,
        redoDepth: 0,
        current: null,
      })
      const texts = () =>
        Array.from(engine.getState().nodes.values(), (node) => node.text)
      engine.plugins.history.undo()
      expect(texts()).toEqual(['B'])
      engine.plugins.history.redo()
      expect(texts()).toEqual(['B'])

      engine.createNode({ type: 'text', text: 'B2' })
      engine.plugins.history.undo()
      expect(texts()).toEqual(['B'])
    },
  )

  it('cannot redo the previous document after replacing an emptied board', () => {
    const engine = createBoardEngine({ plugins: [historyPlugin()] })
    engine.createNode({ type: 'text', text: 'A' })
    engine.plugins.history.undo()

    engine.loadDocument({ nodes: [] }, { mode: 'replace' })
    engine.plugins.history.redo()

    expect(engine.getState().nodes.size).toBe(0)
  })

  it('keeps history when a replacing load is rejected', () => {
    const engine = createBoardEngine({ plugins: [historyPlugin()] })
    engine.createNode({ type: 'text', text: 'A' })
    const load = () => {
      engine.loadDocument({ nodes: [] }, { mode: 'replace' })
      throw new Error('abort')
    }

    expect(() => engine.batch(load)).toThrow('abort')
    engine.createNode({ type: 'text', text: 'A2' })

    expect(engine.plugins.history.getState().undoDepth).toBe(2)
  })

  it('keeps history when a batch catches a failed replacing load', () => {
    const engine = createBoardEngine({
      plugins: [historyPlugin(), connectionsPlugin()],
    })
    const before = engine.createNode({ text: 'before' })
    const source = createBoardEngine({ plugins: [connectionsPlugin()] })
    const from = source.createNode({ text: 'from' })
    const to = source.createNode({ text: 'to' })
    source.plugins.connections.createEdge({ from: from.id, to: to.id })
    const offGuard = engine.addCommandGuard(({ name }) =>
      name === 'edge:create' ? 'blocked' : true,
    )

    engine.batch(() => {
      expect(() =>
        engine.loadDocument(source.exportDocument(), { mode: 'replace' }),
      ).toThrow(CommandBlockedError)
    })
    offGuard()

    expect(engine.plugins.history.getState().undoDepth).toBe(2)
    engine.plugins.history.undo()
    expect([...engine.getState().nodes.keys()]).toEqual([before.id])
  })

  it('undoes and redoes a merged document as one step', () => {
    const engine = createBoardEngine({
      plugins: [connectionsPlugin(), historyPlugin()],
    })
    engine.createNode({ type: 'text', text: 'A' })
    const node = { type: 'text', y: 0, width: 120, height: 80 }
    const count = () => [
      engine.getState().nodes.size,
      engine.plugins.connections.getEdges().length,
    ]

    engine.loadDocument(
      {
        nodes: [
          { ...node, id: 'b1', x: 0, text: 'B1' },
          { ...node, id: 'b2', x: 200, text: 'B2' },
        ],
        edges: [{ id: 'b-edge', fromNode: 'b1', toNode: 'b2' }],
      },
      { mode: 'merge' },
    )
    expect(count()).toEqual([3, 1])
    expect(engine.plugins.history.getState().undoDepth).toBe(2)

    engine.plugins.history.undo()
    expect(count()).toEqual([1, 0])
    engine.plugins.history.redo()
    expect(count()).toEqual([3, 1])
  })

  it('keeps redo when a text edit closes without a change', () => {
    const engine = createBoardEngine({ plugins: [historyPlugin()] })
    const node = engine.createNode({ type: 'text', text: 'Before' })
    engine.updateNode(node.id, { text: 'After' })
    engine.plugins.history.undo()

    engine.beginTextEdit(node.id)
    engine.commitTextEdit(node.id, 'Before')

    expect(engine.getState().interaction.mode).toBe('idle')
    expect(engine.plugins.history.getState()).toMatchObject({
      undoDepth: 1,
      redoDepth: 1,
    })
    engine.plugins.history.redo()
    expect(engine.getNode(node.id).text).toBe('After')
  })

  it('keeps redo and the selection when the board clipboard is empty', () => {
    const engine = createBoardEngine({ plugins: [historyPlugin()] })
    const node = engine.createNode({ type: 'text', text: 'Before' })
    engine.updateNode(node.id, { text: 'After' })
    engine.plugins.history.undo()

    expect(engine.pasteClipboard()).toEqual([])

    expect(engine.getSelection()).toEqual([node.id])
    expect(engine.plugins.history.canRedo()).toBe(true)
  })

  it('undoes and redoes edge reconnect updates', () => {
    const engine = createBoardEngine({
      plugins: [connectionsPlugin(), historyPlugin()],
    })

    const first = engine.createNode({
      type: 'text',
      x: 0,
      y: 0,
      text: 'Node',
    })
    const second = engine.createNode({
      type: 'text',
      x: 200,
      y: 0,
      text: 'Node',
    })
    const third = engine.createNode({
      type: 'text',
      x: 400,
      y: 0,
      text: 'Node',
    })
    const edge = engine.plugins.connections.createEdge({
      from: first.id,
      to: second.id,
      fromAnchor: { side: 'right', offset: 0.3 },
      toAnchor: { side: 'left', offset: 0.6 },
      label: 'A->B',
      data: {},
    })

    engine.plugins.history.clear()
    engine.plugins.connections.updateEdge(edge.id, {
      to: third.id,
      toAnchor: undefined,
    })

    expect(engine.plugins.connections.getEdge(edge.id)).toMatchObject({
      to: third.id,
      fromAnchor: { side: 'right', offset: 0.3 },
      toAnchor: undefined,
    })

    engine.plugins.history.undo()
    expect(engine.plugins.connections.getEdge(edge.id)).toMatchObject({
      to: second.id,
      toAnchor: { side: 'left', offset: 0.6 },
    })

    engine.plugins.history.redo()
    expect(engine.plugins.connections.getEdge(edge.id)).toMatchObject({
      to: third.id,
      toAnchor: undefined,
    })
  })

  it('undoes and redoes mixed node and connection changes captured in one batch', () => {
    const engine = createBoardEngine({
      plugins: [connectionsPlugin(), historyPlugin()],
    })
    const first = engine.createNode({
      type: 'text',
      x: 0,
      y: 0,
      text: 'Before',
    })
    const second = engine.createNode({
      type: 'text',
      x: 200,
      y: 0,
      text: 'Target',
    })
    engine.plugins.history.clear()

    engine.batch(() => {
      engine.updateNode(first.id, { text: 'After' })
      engine.plugins.connections.createEdge({
        from: first.id,
        to: second.id,
        label: 'batched',
        data: {},
      })
    })

    expect(engine.getNode(first.id).text).toBe('After')
    expect(engine.plugins.connections.getEdges()).toHaveLength(1)

    engine.plugins.history.undo()
    expect(engine.getNode(first.id).text).toBe('Before')
    expect(engine.plugins.connections.getEdges()).toHaveLength(0)

    engine.plugins.history.redo()
    expect(engine.getNode(first.id).text).toBe('After')
    expect(engine.plugins.connections.getEdges()).toHaveLength(1)
    expect(engine.plugins.connections.getEdges()[0]).toMatchObject({
      from: first.id,
      to: second.id,
      label: 'batched',
    })
  })
})
