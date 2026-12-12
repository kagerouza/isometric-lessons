import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoLink, IsoRing, shades, viewBoxFor, type ShadeName } from '../../../iso'
import type { NodeId, NodeState, Step } from './steps'

/*
 * Floor plan (world units), 14 × 5. The heap as a graph, read left to right from the roots: each retainer sits
 * to the left of what it holds, joined by a link across the block tops (z 0.5). The three Sessions stack forward (+y) so every
 * front-face label stays clear of the block in front of it.
 *
 *   GC roots   x 0.3 .. 2.6    y 1.6 .. 2.8
 *   Context    x 3.1 .. 5.4    y 1.6 .. 2.8
 *   Map        x 5.9 .. 8.2    y 1.6 .. 2.8
 *   array      x 8.7 .. 11.0   y 1.6 .. 2.8
 *   Session k  x 11.6 .. 14.0  y 0.2 / 2.1 / 4.0, depth 1
 *   counter    x 0.3 .. 3.5    y 4.0 .. 5.0   thin plate on the front row
 */
const COLS = 14
const ROWS = 5

interface Place {
  x: number
  y: number
  w: number
  d: number
  label: string
}
const PLACE: Record<NodeId, Place> = {
  roots: { x: 0.3, y: 1.6, w: 2.3, d: 1.2, label: 'GC roots' },
  ctx: { x: 3.1, y: 1.6, w: 2.3, d: 1.2, label: 'Context' },
  map: { x: 5.9, y: 1.6, w: 2.3, d: 1.2, label: 'cache Map' },
  arr: { x: 8.7, y: 1.6, w: 2.3, d: 1.2, label: 'array' },
  s1: { x: 11.6, y: 0.2, w: 2.4, d: 1, label: 'Session 1' },
  s2: { x: 11.6, y: 2.1, w: 2.4, d: 1, label: 'Session 2' },
  s3: { x: 11.6, y: 4.0, w: 2.4, d: 1, label: 'Session 3' },
}
/** Each node's retainer in this heap. */
const PARENT: Partial<Record<NodeId, NodeId>> = { ctx: 'roots', map: 'ctx', arr: 'map', s1: 'arr', s2: 'arr', s3: 'arr' }
const ORDER: NodeId[] = ['roots', 'ctx', 'map', 'arr', 's1', 's2', 's3']

const TONE: Record<NodeState, ShadeName> = {
  rest: 'macro',
  idle: 'neutral',
  focus: 'stack',
  leak: 'webapi',
  freed: 'micro',
}

const centre = (id: NodeId, z = 0) => ({ x: PLACE[id].x + PLACE[id].w / 2, y: PLACE[id].y + PLACE[id].d / 2, z })

export function Scene({ step }: { step: Step }) {
  const { nodes, links, path = [], counter, ring } = step
  const present = ORDER.filter((id) => nodes[id])

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Heap graph: ${present.map((id) => `${PLACE[id].label} (${nodes[id]})`).join(', ')}${
        counter ? `. ${counter.text}` : ''
      }`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />

      {ring && <IsoRing key={`ring-${ring}`} cx={centre(ring).x} cy={centre(ring).y} r={1.2} spinning={false} tone="alert" />}

      <AnimatePresence>
        {present.map((id) => {
          const p = PLACE[id]
          const state = nodes[id] as NodeState
          return (
            <IsoBlock
              key={`node-${id}`}
              at={{ x: p.x, y: p.y, z: 0 }}
              w={p.w}
              d={p.d}
              h={0.5}
              tone={TONE[state]}
              label={p.label}
              active={state === 'focus'}
              enterFrom={{ x: 0, y: 0, z: 1.2 }}
              exitTo={{ x: 0, y: 0, z: 1.5 }}
            />
          )
        })}
      </AnimatePresence>

      {/* References run across the block tops, drawn after the blocks so a lit retainer path stays visible. */}
      <AnimatePresence>
        {links.map((id) => {
          const parent = PARENT[id]
          if (!parent) return null
          const lit = path.includes(id)
          return (
            <IsoLink
              key={`link-${id}`}
              from={centre(parent, 0.5)}
              to={centre(id, 0.5)}
              color={lit ? shades.stack.top : shades.neutral.edge}
              active={lit}
            />
          )
        })}
      </AnimatePresence>

      {/* The counter sits in front of the roots, so it is drawn after them. */}
      {counter && (
        <IsoBlock
          at={{ x: 0.3, y: 4, z: 0 }}
          w={3.2}
          d={1}
          h={0.2}
          tone={counter.tone}
          label={counter.text}
          labelOn="top"
        />
      )}
    </svg>
  )
}
