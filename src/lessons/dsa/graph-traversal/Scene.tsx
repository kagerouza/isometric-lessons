import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoLink, IsoPad, IsoRing, shades, viewBoxFor, type ShadeName } from '../../../iso'
import type { NodeId, Step } from './steps'

/*
 * Floor plan (world units), 9 × 10. The graph is laid out by hops from A, like a tree: each ring of
 * distance sits 3.0 further forward (x + y), nodes in one ring spread along the anti-diagonal.
 *
 *   A (1.2, 1.2)
 *   B (1.4, 4.0)   C (4.0, 1.4)      one hop
 *   D (2.9, 5.5)   E (5.5, 2.9)      two hops
 *   F (5.7, 5.7)                     three hops
 *
 *   queue / stack   x 0.4..7.9, y 8.0..9.3   front (queue) or bottom (stack) on the left
 */
const COLS = 9
const ROWS = 10
const NODE = { w: 1.4, d: 1.4, h: 0.5 }
const SLOT = { w: 1.15, d: 0.95, h: 0.5 }

const CENTRE: Record<NodeId, { x: number; y: number }> = {
  A: { x: 1.2, y: 1.2 },
  B: { x: 1.4, y: 4.0 },
  C: { x: 4.0, y: 1.4 },
  D: { x: 2.9, y: 5.5 },
  E: { x: 5.5, y: 2.9 },
  F: { x: 5.7, y: 5.7 },
}
const IDS = Object.keys(CENTRE) as NodeId[]
const EDGES: [NodeId, NodeId][] = [
  ['A', 'B'],
  ['A', 'C'],
  ['B', 'D'],
  ['C', 'E'],
  ['D', 'F'],
  ['E', 'F'],
]

export function Scene({ step }: { step: Step }) {
  const { mode, order, box, current, skip } = step
  const waiting = new Set(box.map((b) => b.node))

  const tone = (id: NodeId): ShadeName => {
    if (id === current) return 'stack'
    if (order.includes(id)) return 'micro'
    if (waiting.has(id)) return 'macro'
    return 'neutral'
  }
  const label = (id: NodeId) => (order.includes(id) ? `${id} ${order.indexOf(id) + 1}` : id)
  const nodes = [...IDS].sort((a, b) => CENTRE[a].x + CENTRE[a].y - (CENTRE[b].x + CENTRE[b].y))

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2)}
      className="h-auto w-full"
      role="img"
      aria-label={`${mode.toUpperCase()}. Visited: ${order.join(' ') || 'none'}. ${mode === 'bfs' ? 'Queue' : 'Stack'}: ${
        box.map((b) => b.node).join(' ') || 'empty'
      }.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad
        x={0.4}
        y={8.0}
        w={7.5}
        d={1.3}
        tone="macro"
        label={mode === 'bfs' ? 'queue · shift from the left' : 'stack · pop from the right'}
        active={box.length > 0}
      />

      {skip && <IsoRing cx={CENTRE[skip].x} cy={CENTRE[skip].y} r={1.15} spinning={false} tone="alert" />}

      {EDGES.map(([a, b]) => {
        const active = current !== undefined && (a === current || b === current)
        return (
          <IsoLink
            key={`edge-${a}${b}`}
            from={{ ...CENTRE[a], z: 0 }}
            to={{ ...CENTRE[b], z: 0 }}
            color={active ? shades.stack.top : shades.neutral.edge}
            active={active}
          />
        )
      })}

      {nodes.map((id) => (
        <IsoBlock
          key={`node-${id}`}
          at={{ x: CENTRE[id].x - NODE.w / 2, y: CENTRE[id].y - NODE.d / 2, z: 0 }}
          w={NODE.w}
          d={NODE.d}
          h={NODE.h}
          tone={tone(id)}
          label={label(id)}
          active={id === current}
        />
      ))}

      <AnimatePresence>
        {box.map((b, i) => (
          <IsoBlock
            key={`${mode}-${b.id}`}
            at={{ x: 0.6 + i * 1.45, y: 8.2, z: 0 }}
            w={SLOT.w}
            d={SLOT.d}
            h={SLOT.h}
            tone="macro"
            label={b.node}
            enterFrom={{ x: 0, y: -2, z: 1.5 }}
            exitTo={{ x: 0, y: -2, z: 1.5 }}
          />
        ))}
      </AnimatePresence>
    </svg>
  )
}
