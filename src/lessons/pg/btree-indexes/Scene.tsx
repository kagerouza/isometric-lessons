import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoLink, IsoPad, shades, viewBoxFor, type ShadeName } from '../../../iso'
import type { Step } from './steps'

/*
 * Floor plan (world units), 12 × 10. The B-tree uses the React course's tree layout: root at the back, siblings on
 * the anti-diagonal (x + k, y − k), each level further forward. The heap is a row of page blocks along the front.
 *
 *   index pad   x 0.3..8.4   y 0.3..7.4
 *     root      (1.0, 1.0)                                  x + y = 2
 *     inner     (1.55, 3.95) (3.95, 1.55)                   x + y = 5.5
 *     leaves    (2.7, 6.3) (3.9, 5.1) (5.1, 3.9) (6.3, 2.7)   x + y = 9
 *   heap pad    x 0.3..12   y 7.8..9.8   6 of the 541 pages: 0, 1, 2, …, 539, 540
 * Nodes are 1.6 × 0.8. The path to 'u77@a.io' is root → inner 1 → leaf 2 (sorted as text, u77… sits about
 * three quarters of the way through), and the row lives in page 0.
 */
const COLS = 12
const ROWS = 10
const NODE = { w: 1.6, d: 0.8, h: 0.5 }

interface Node {
  id: string
  x: number
  y: number
  label: string
  parent?: string
  onPath: boolean
}
const NODES: Node[] = [
  { id: 'root', x: 1.0, y: 1.0, label: 'root', onPath: true },
  { id: 'i0', x: 1.55, y: 3.95, label: 'inner', parent: 'root', onPath: false },
  { id: 'i1', x: 3.95, y: 1.55, label: 'inner', parent: 'root', onPath: true },
  { id: 'l0', x: 2.7, y: 6.3, label: 'leaf', parent: 'i0', onPath: false },
  { id: 'l1', x: 3.9, y: 5.1, label: 'leaf', parent: 'i0', onPath: false },
  { id: 'l2', x: 5.1, y: 3.9, label: 'u77…', parent: 'i1', onPath: true },
  { id: 'l3', x: 6.3, y: 2.7, label: 'leaf', parent: 'i1', onPath: false },
]
const byId = Object.fromEntries(NODES.map((n) => [n.id, n]))
const centre = (n: Node) => ({ x: n.x + NODE.w / 2, y: n.y + NODE.d / 2, z: 0 })

const PAGES = ['page 0', 'page 1', 'page 2', '…', 'p 539', 'p 540']
const PX = (i: number) => 0.4 + i * 1.95

export function Scene({ step }: { step: Step }) {
  const { tree, heap } = step
  const path = tree === 'path'
  const nodeTone = (n: Node): ShadeName => (path && n.onPath ? (n.id === 'l2' ? 'micro' : 'stack') : 'macro')
  const pageTone = (i: number): ShadeName =>
    heap === 'scan' ? (i === 0 ? 'micro' : 'webapi') : heap === 'hit' && i === 0 ? 'micro' : 'neutral'

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 1.4)}
      className="h-auto w-full"
      role="img"
      aria-label={`${tree === 'none' ? 'No index.' : `B-tree index on email, 3 levels${path ? ', path root → inner → leaf for u77@a.io lit' : ''}.`} Heap of 541 pages: ${
        heap === 'scan' ? 'every page read' : heap === 'hit' ? 'only page 0 read' : 'at rest'
      }.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={0.3} y={0.3} w={8.1} d={7.1} tone="macro" label="index users_email" active={tree !== 'none'} />
      <IsoPad x={0.3} y={7.8} w={11.4} d={2} tone="neutral" label="heap users · 541 pages" active={heap !== 'rest'} />

      <AnimatePresence>
        {tree !== 'none' &&
          NODES.filter((n) => n.parent).map((n) => (
            <IsoLink
              key={`link-${n.id}`}
              from={centre(byId[n.parent!])}
              to={centre(n)}
              color={path && n.onPath ? shades.stack.top : shades.neutral.edge}
              active={path && n.onPath}
            />
          ))}
      </AnimatePresence>
      <AnimatePresence>
        {tree !== 'none' &&
          NODES.map((n) => (
            <IsoBlock
              key={n.id}
              at={{ x: n.x, y: n.y, z: 0 }}
              w={NODE.w}
              d={NODE.d}
              h={NODE.h}
              tone={nodeTone(n)}
              label={n.label}
              active={path && n.onPath}
              enterFrom={{ x: 0, y: 0, z: 1.5 }}
              exitTo={{ x: 0, y: 0, z: 1.5 }}
            />
          ))}
      </AnimatePresence>

      {PAGES.map((p, i) =>
        p === '…' ? null : (
          <IsoBlock
            key={p}
            at={{ x: PX(i), y: 8.2, z: 0 }}
            w={1.6}
            d={1.2}
            h={heap === 'rest' ? 0.3 : 0.5}
            tone={pageTone(i)}
            label={p}
            active={pageTone(i) === 'micro'}
          />
        ),
      )}
    </svg>
  )
}
