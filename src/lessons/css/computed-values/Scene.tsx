import { AnimatePresence } from 'motion/react'
import { IsoArrow, IsoBlock, IsoGrid, IsoLink, IsoPad, shades, viewBoxFor, type ShadeName } from '../../../iso'
import type { NodeId, Stage, Step } from './steps'

/*
 * Floor plan (world units), 11 × 8. The DOM tree on the left, drawn like a file tree (each level one step
 * further forward and to the right), the value pipeline for the element in focus on the right.
 *
 *   DOM tree         x 0.2..5.6,  y 0.2..7.2
 *     .a             x 0.4..3.6,  y 0.4..1.4
 *     .b             x 1.0..4.2,  y 1.8..2.8
 *     .c             x 1.6..4.8,  y 3.2..4.2
 *     .d  .e         x 2.2..5.4,  y 4.6..5.6 and 6.0..7.0   (siblings, both children of .c)
 *   pipeline         x 6.0..10.6
 *     specified      y 0.2..1.7
 *     computed       y 2.6..4.1
 *     used           y 5.0..6.5
 *
 * Everything is a thin plate (labels on the top face, ~14 chars on the 3.2-wide tree plates, ~18 on the
 * 4-wide value plates). The only thing that rises is the inheritance arrow, which arcs between tree plates.
 */
const COLS = 11
const ROWS = 8
const W = 3.2
const D = 1.0

const NODE: Record<NodeId, { x: number; y: number }> = {
  a: { x: 0.4, y: 0.4 },
  b: { x: 1.0, y: 1.8 },
  c: { x: 1.6, y: 3.2 },
  d: { x: 2.2, y: 4.6 },
  e: { x: 2.2, y: 6.0 },
}
const ORDER: NodeId[] = ['a', 'b', 'c', 'd', 'e']
const PARENT: Partial<Record<NodeId, NodeId>> = { b: 'a', c: 'b', d: 'c', e: 'c' }

const STAGES: { id: Stage; label: string; y: number }[] = [
  { id: 'spec', label: 'specified', y: 0.2 },
  { id: 'comp', label: 'computed', y: 2.6 },
  { id: 'used', label: 'used', y: 5.0 },
]

export function Scene({ step }: { step: Step }) {
  const { labels, focus, from, pipe } = step
  const nodeTone = (id: NodeId): ShadeName => (id === focus ? 'stack' : 'neutral')
  const stageTone = (id: Stage): ShadeName => {
    if (!pipe || id !== pipe.stage) return 'neutral'
    return id === 'spec' ? 'stack' : 'micro'
  }
  const link = shades.neutral.edge

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Tree: ${ORDER.map((id) => labels[id]).join(', ')}.${
        pipe ? ` In focus: specified ${pipe.spec}, computed ${pipe.comp}, used ${pipe.used}.` : ''
      }`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={0.2} y={0.2} w={5.4} d={7.0} tone="neutral" label="DOM tree" />
      {STAGES.map((s) => (
        <IsoPad key={s.id} x={6} y={s.y} w={4.6} d={1.5} tone="macro" label={s.label} active={pipe?.stage === s.id} />
      ))}

      {ORDER.map((id) => {
        const p = PARENT[id]
        if (!p) return null
        const a = NODE[p]
        const b = NODE[id]
        const elbow = { x: a.x + 0.3, y: b.y + D / 2 }
        return (
          <g key={`link-${id}`}>
            <IsoLink from={{ x: a.x + 0.3, y: a.y + D }} to={elbow} color={link} />
            <IsoLink from={elbow} to={{ x: b.x, y: b.y + D / 2 }} color={link} />
          </g>
        )
      })}

      {ORDER.map((id) => (
        <IsoBlock
          key={`tree-${id}`}
          at={{ x: NODE[id].x, y: NODE[id].y, z: 0 }}
          w={W}
          d={D}
          h={0.2}
          tone={nodeTone(id)}
          label={labels[id]}
          labelOn="top"
          active={id === focus}
        />
      ))}

      <AnimatePresence>
        {focus && from && (
          <IsoArrow
            key={`inherit-${from}-${focus}`}
            from={{ x: NODE[from].x + W + 0.3, y: NODE[from].y + 0.5, z: 0.1 }}
            to={{ x: NODE[focus].x + W + 0.3, y: NODE[focus].y + 0.5, z: 0.1 }}
            color={shades.micro.left}
            arc={1}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {pipe &&
          STAGES.map((s) => (
            <IsoBlock
              key={`pipe-${s.id}-${pipe.key}`}
              at={{ x: 6.3, y: s.y + 0.2, z: 0 }}
              w={4}
              d={1.1}
              h={0.3}
              tone={stageTone(s.id)}
              label={pipe[s.id]}
              labelOn="top"
              enterFrom={{ x: -3, y: 0, z: 1 }}
              exitTo={{ x: 2, y: 0, z: 1 }}
            />
          ))}
      </AnimatePresence>
    </svg>
  )
}
