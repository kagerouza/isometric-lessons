import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoLink, IsoRing, shades, viewBoxFor, type ShadeName } from '../../../iso'
import type { NodeId, Step } from './steps'

/*
 * Floor plan (world units), 13 × 12. The trie reads top-down on screen: each level sits 3.2 further forward
 * (x + y), and siblings spread along the anti-diagonal (x - y) so they sit level. Centres:
 *
 *   level 0   root (1.45, 0.95)
 *   level 1   c (1.6, 4.0)        d (4.5, 1.1)
 *   level 2   ca (3.2, 5.6)       do (6.1, 2.7)
 *   level 3   car (3.9, 8.1)      cat (5.7, 6.3)      dog (7.7, 4.3)
 *   level 4   cart (5.5, 9.7)
 *
 *   status    x 7.6..12.4, y 10.6..11.5   what the current call is doing
 */
const COLS = 13
const ROWS = 12
const NODE = { w: 1.3, d: 1.3, h: 0.45 }

const CENTRE: Record<NodeId, { x: number; y: number }> = {
  root: { x: 1.45, y: 0.95 },
  c: { x: 1.6, y: 4.0 },
  d: { x: 4.5, y: 1.1 },
  ca: { x: 3.2, y: 5.6 },
  do: { x: 6.1, y: 2.7 },
  car: { x: 3.9, y: 8.1 },
  cat: { x: 5.7, y: 6.3 },
  dog: { x: 7.7, y: 4.3 },
  cart: { x: 5.5, y: 9.7 },
}
const PARENT: Partial<Record<NodeId, NodeId>> = {
  c: 'root',
  d: 'root',
  ca: 'c',
  do: 'd',
  car: 'ca',
  cat: 'ca',
  dog: 'do',
  cart: 'car',
}
const letter = (id: NodeId) => (id === 'root' ? 'root' : id.slice(-1))
const at = (id: NodeId) => ({ x: CENTRE[id].x - NODE.w / 2, y: CENTRE[id].y - NODE.d / 2, z: 0 })

export function Scene({ step }: { step: Step }) {
  const { nodes, ends, path = [], fresh = [], hit, miss, status } = step
  const lit = new Set<NodeId>([...path, ...fresh, ...(hit ? [hit] : [])])

  const tone = (id: NodeId): ShadeName => {
    if (id === hit) return 'micro'
    if (fresh.includes(id)) return 'webapi'
    if (path.includes(id)) return 'stack'
    if (ends.includes(id)) return 'micro'
    return id === 'root' ? 'neutral' : 'macro'
  }
  const order = [...nodes].sort((a, b) => CENTRE[a].x + CENTRE[a].y - (CENTRE[b].x + CENTRE[b].y))

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Trie with ${nodes.length - 1} letter nodes. Words end at: ${ends.join(', ') || 'none'}. ${status}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />

      {miss && <IsoRing cx={CENTRE[miss].x} cy={CENTRE[miss].y} r={1.1} spinning={false} tone="alert" />}

      <AnimatePresence>
        {nodes
          .filter((id) => PARENT[id])
          .map((id) => {
            const p = PARENT[id]!
            const active = lit.has(id) && lit.has(p)
            return (
              <IsoLink
                key={`edge-${id}`}
                from={{ ...CENTRE[p], z: 0 }}
                to={{ ...CENTRE[id], z: 0 }}
                color={active ? shades.stack.top : shades.neutral.edge}
                active={active}
              />
            )
          })}
      </AnimatePresence>

      <AnimatePresence>
        {order.map((id) => (
          <IsoBlock
            key={`node-${id}`}
            at={at(id)}
            w={NODE.w}
            d={NODE.d}
            h={ends.includes(id) ? NODE.h + 0.2 : NODE.h}
            tone={tone(id)}
            label={letter(id)}
            active={id === hit || fresh.includes(id) || id === miss}
            enterFrom={{ x: 0, y: 0, z: 1.5 }}
          />
        ))}
      </AnimatePresence>

      <IsoBlock key="status" at={{ x: 7.6, y: 10.6, z: 0 }} w={4.8} d={0.9} h={0.35} tone="neutral" label={status} />
    </svg>
  )
}
