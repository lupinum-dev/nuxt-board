import { devices, expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'

test.use({ ...devices['Pixel 7'] })

async function openBoard(page: Page) {
  await page.goto('/')
  await page.waitForFunction(() =>
    Boolean(
      (
        window as unknown as {
          __boardPlayground?: { engine?: unknown }
        }
      ).__boardPlayground?.engine,
    ),
  )
  const closeSettings = page.getByRole('button', { name: 'Close settings' })
  if (await closeSettings.isVisible()) await closeSettings.click()
  await page.addStyleTag({
    content: '.playground-panel, main > header { display: none !important; }',
  })
}

async function emptyBoardPoint(page: Page) {
  return page.locator('.board-root').evaluate((board) => {
    const bounds = board.getBoundingClientRect()
    const candidates = Array.from({ length: 8 }, (_, column) =>
      Array.from({ length: 8 }, (_, row) => ({
        x: bounds.left + ((column + 0.5) * bounds.width) / 8,
        y: bounds.top + ((row + 0.5) * bounds.height) / 8,
      })),
    ).flat()
    const point = candidates.find(({ x, y }) => {
      const target = document.elementFromPoint(x, y)
      return (
        target instanceof Element &&
        board.contains(target) &&
        !target.closest(
          '[data-node-id], [data-board-interactive="true"], button, input, select, textarea, a[href]',
        )
      )
    })
    if (!point) throw new Error('Could not find an empty canvas point')
    return point
  })
}

test('touch tap on empty canvas clears selection', async ({ page }) => {
  await openBoard(page)
  await page.evaluate(() => {
    const engine = (
      window as unknown as {
        __boardPlayground: {
          engine: {
            getState: () => { nodes: Map<string, { id: string }> }
            select: (id: string) => void
          }
        }
      }
    ).__boardPlayground.engine
    const node = engine.getState().nodes.values().next().value
    if (!node) throw new Error('Expected a seeded node')
    engine.select(node.id)
  })
  const point = await emptyBoardPoint(page)

  await page.touchscreen.tap(point.x, point.y)

  await expect
    .poll(() =>
      page.evaluate(
        () =>
          (
            window as unknown as {
              __boardPlayground: {
                engine: { getSelection: () => readonly string[] }
              }
            }
          ).__boardPlayground.engine.getSelection().length,
      ),
    )
    .toBe(0)
})

test('one-finger touch movement pans the canvas', async ({ context, page }) => {
  await openBoard(page)
  const point = await emptyBoardPoint(page)
  const cameraBefore = await page.evaluate(
    () =>
      (
        window as unknown as {
          __boardPlayground: {
            engine: {
              getState: () => { camera: { x: number; y: number; z: number } }
            }
          }
        }
      ).__boardPlayground.engine.getState().camera,
  )
  const session = await context.newCDPSession(page)

  await session.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: [{ id: 1, x: point.x, y: point.y }],
  })
  await session.send('Input.dispatchTouchEvent', {
    type: 'touchMove',
    touchPoints: [{ id: 1, x: point.x + 48, y: point.y + 32 }],
  })
  await session.send('Input.dispatchTouchEvent', {
    type: 'touchEnd',
    touchPoints: [],
  })

  await expect
    .poll(() =>
      page.evaluate(
        () =>
          (
            window as unknown as {
              __boardPlayground: {
                engine: {
                  getState: () => {
                    camera: { x: number; y: number; z: number }
                  }
                }
              }
            }
          ).__boardPlayground.engine.getState().camera,
      ),
    )
    .toEqual({
      ...cameraBefore,
      x: cameraBefore.x + 48 / cameraBefore.z,
      y: cameraBefore.y + 32 / cameraBefore.z,
    })
})

test('a finger draws a connection from the selected node', async ({
  context,
  page,
}) => {
  await openBoard(page)
  const readEdges = () =>
    page.evaluate(() =>
      (
        window as unknown as {
          __boardPlayground: {
            engine: {
              plugins: {
                connections: {
                  getEdges: () => readonly { from: string; to: string }[]
                }
              }
            }
          }
        }
      ).__boardPlayground.engine.plugins.connections
        .getEdges()
        .map(({ from, to }) => ({ from, to })),
    )
  // Two neighbours in a column, large enough on screen to show handles.
  const [from, to] = await page.evaluate(() => {
    const { engine } = (
      window as unknown as {
        __boardPlayground: {
          engine: {
            getState: () => {
              nodes: Map<
                string,
                { id: string; x: number; y: number; height: number }
              >
            }
            zoomTo: (zoom: number) => Promise<void>
            panTo: (point: { x: number; y: number }) => Promise<void>
          }
        }
      }
    ).__boardPlayground
    const nodes = [...engine.getState().nodes.values()]
    const source = nodes[5]!
    const target = nodes.find(
      (node) => node.x === source.x && node.y > source.y,
    )!
    void engine.zoomTo(0.8)
    void engine.panTo({ x: source.x - 40, y: source.y - 80 })
    return [source.id, target.id]
  })
  const before = await readEdges()

  const source = page.locator(`[data-node-id="${from}"]`)
  await source.tap()
  const handle = page.locator(
    `[data-connection-create-handle][data-connection-side="bottom"]`,
  )
  await expect(handle).toHaveAttribute('data-connection-node-id', from!)

  const start = (await handle.boundingBox())!
  const end = (await page.locator(`[data-node-id="${to}"]`).boundingBox())!
  const session = await context.newCDPSession(page)
  const x = start.x + start.width / 2
  const y = start.y + start.height / 2
  const steps = 5
  await session.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: [{ id: 1, x, y }],
  })
  for (let step = 1; step <= steps; step += 1) {
    await session.send('Input.dispatchTouchEvent', {
      type: 'touchMove',
      touchPoints: [
        {
          id: 1,
          x: x + ((end.x + end.width / 2 - x) * step) / steps,
          y: y + ((end.y + end.height / 2 - y) * step) / steps,
        },
      ],
    })
  }
  await session.send('Input.dispatchTouchEvent', {
    type: 'touchEnd',
    touchPoints: [],
  })

  await expect.poll(readEdges).toEqual([...before, { from, to }])
})

test('a finger drags a card by its text', async ({ context, page }) => {
  await openBoard(page)
  const readNode = () =>
    page.evaluate(() => {
      const { engine } = (
        window as unknown as {
          __boardPlayground: {
            engine: {
              getState: () => {
                nodes: Map<string, { id: string; x: number; y: number }>
              }
            }
          }
        }
      ).__boardPlayground
      const { id, x, y } = [...engine.getState().nodes.values()][5]!
      return { id, x, y }
    })
  await page.evaluate(() => {
    const { engine } = (
      window as unknown as {
        __boardPlayground: {
          engine: {
            getState: () => { nodes: Map<string, { x: number; y: number }> }
            zoomTo: (zoom: number) => Promise<void>
            panTo: (point: { x: number; y: number }) => Promise<void>
          }
        }
      }
    ).__boardPlayground
    const node = [...engine.getState().nodes.values()][5]!
    void engine.zoomTo(0.8)
    void engine.panTo({ x: node.x - 40, y: node.y - 80 })
  })
  const before = await readNode()
  const content = page.locator(
    `[data-node-id="${before.id}"] .board-node__content`,
  )
  const box = (await content.boundingBox())!
  const x = box.x + 30
  const y = box.y + 30
  const session = await context.newCDPSession(page)
  await session.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: [{ id: 1, x, y }],
  })
  // Several moves: the browser takes a touch over after the first one.
  for (let step = 1; step <= 5; step += 1) {
    await session.send('Input.dispatchTouchEvent', {
      type: 'touchMove',
      touchPoints: [{ id: 1, x: x + step * 16, y: y + step * 16 }],
    })
  }
  await session.send('Input.dispatchTouchEvent', {
    type: 'touchEnd',
    touchPoints: [],
  })

  await expect
    .poll(async () => {
      const after = await readNode()
      return [after.x - before.x, after.y - before.y]
    })
    .toEqual([100, 100])
})
