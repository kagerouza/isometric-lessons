import { AnimatePresence } from 'motion/react'
import { IsoArrow, IsoBlock, IsoGrid, IsoPad, IsoRing, shades, viewBoxFor, type ShadeName } from '../../../iso'
import type { EdgeId, Entry, NodeId, Step } from './steps'

/*
 * Floor plan (world units), 9 × 11. The graph is a diamond read top-down on screen: S at the back, A and B
 * level with each other on the anti-diagonal, T at the front.
 *
 *   S (1.3, 1.3)
 *   A (1.9, 5.5)   B (5.5, 1.9)
 *   T (6.1, 6.1)
 *   weights      thin plates at each edge's midpoint
 *
 *   priority queue   x 0.4..7.6, y 8.6..9.9   entries in array order, left = index 0 (shifted next after a sort)
 *
 * Edges are arrows (the graph is directed) drawn first, stopping short of the node so the head stays visible.
 */
const COLS = 9
const ROWS = 11
const NODE = { w: 1.5, d: 1.5, h: 0.5 }

const CENTRE: Record<NodeId, { x: number; y: number }> = {
  S: { x: 1.3, y: 1.3 },
  A: { x: 1.9, y: 5.5 },
  B: { x: 5.5, y: 1.9 },
  T: { x: 6.1, y: 6.1 },
}
const EDGES: Record<EdgeId, { from: NodeId; to: NodeId; w: number }> = {
  SA: { from: 'S', to: 'A', w: 4 },
  SB: { from: 'S', to: 'B', w: 1 },
  BA: { from: 'B', to: 'A', w: 2 },
  AT: { from: 'A', to: 'T', w: 1 },
  BT: { from: 'B', to: 'T', w: 6 },
}
const IDS = Object.keys(CENTRE) as NodeId[]

/** A point `gap` world units back from `b` toward `a`. */
function shy(a: { x: number; y: number }, b: { x: number; y: number }, gap: number) {
  const dx = b.x - a.x
  const dy = b.y - a.y
  const len = Math.hypot(dx, dy)
  return { x: b.x - (dx / len) * gap, y: b.y - (dy / len) * gap }
}

export function Scene({ step }: { step: Step }) {
  const { dist, done, pq, current, relax = [], skip } = step

  const tone = (id: NodeId): ShadeName => {
    if (id === current) return 'stack'
    if (done.includes(id)) return 'micro'
    if (dist[id] !== undefined) return 'macro'
    return 'neutral'
  }
  const stale = (e: Entry) => done.includes(e.node) || e.d > (dist[e.node] ?? Infinity)
  const nodes = [...IDS].sort((a, b) => CENTRE[a].x + CENTRE[a].y - (CENTRE[b].x + CENTRE[b].y))

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Distances: ${IDS.map((id) => `${id} ${dist[id] ?? 'infinity'}`).join(', ')}. Settled: ${
        done.join(' ') || 'none'
      }. Queue: ${pq.map((e) => `${e.d} ${e.node}`).join(', ') || 'empty'}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={0.4} y={8.6} w={7.2} d={1.3} tone="macro" label="priority queue · [dist, node]" active={pq.length > 0} />

      {skip && <IsoRing cx={CENTRE[skip].x} cy={CENTRE[skip].y} r={1.2} spinning={false} tone="alert" />}

      {(Object.keys(EDGES) as EdgeId[]).map((id) => {
        const e = EDGES[id]
        const on = relax.includes(id)
        const from = shy(CENTRE[e.to], CENTRE[e.from], 0.75)
        const to = shy(CENTRE[e.from], CENTRE[e.to], 1.3)
        return (
          <IsoArrow
            key={`edge-${id}`}
            from={{ ...from, z: 0.05 }}
            to={{ ...to, z: 0.05 }}
            color={on ? shades.stack.top : shades.neutral.edge}
            arc={0}
          />
        )
      })}

      {(Object.keys(EDGES) as EdgeId[]).map((id) => {
        const e = EDGES[id]
        const m = { x: (CENTRE[e.from].x + CENTRE[e.to].x) / 2, y: (CENTRE[e.from].y + CENTRE[e.to].y) / 2 }
        return (
          <IsoBlock
            key={`w-${id}`}
            at={{ x: m.x - 0.3, y: m.y - 0.3, z: 0 }}
            w={0.6}
            d={0.6}
            h={0.12}
            tone={relax.includes(id) ? 'stack' : 'neutral'}
            label={String(e.w)}
            labelOn="top"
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
          label={`${id} ${dist[id] ?? '∞'}`}
          active={id === current}
        />
      ))}

      <AnimatePresence>
        {pq.map((e, i) => (
          <IsoBlock
            key={`pq-${e.id}`}
            at={{ x: 0.6 + i * 1.75, y: 8.8, z: 0 }}
            w={1.45}
            d={0.95}
            h={0.5}
            tone={stale(e) ? 'neutral' : 'macro'}
            label={`${e.d} ${e.node}`}
            enterFrom={{ x: 0, y: -2.5, z: 1.5 }}
            exitTo={{ x: 0, y: -2.5, z: 1.5 }}
          />
        ))}
      </AnimatePresence>
    </svg>
  )
}
