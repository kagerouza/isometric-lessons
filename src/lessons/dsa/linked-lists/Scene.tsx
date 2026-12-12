import { AnimatePresence } from 'motion/react'
import { IsoArrow, IsoBlock, IsoGrid, IsoPad, shades, viewBoxFor, type ShadeName } from '../../../iso'
import type { NodeId, Step } from './steps'

/*
 * Floor plan (world units), 12 × 7.
 *
 *   head           x 0.3..2.1,  y 0.4..1.4    the head variable
 *   node           x 0.3..2.1,  y 2.2..3.2    at()'s cursor variable, while it walks
 *   hops           x 0.3..2.1,  y 4.0..5.0    the hops counter
 *   heap           x 2.8..11.6, y 0.3..6.3    nodes sit where the heap had room, not in list order:
 *                    a (3.4, 3.6)   b (6.2, 1.0)   c (9.6, 0.8)   d (9.0, 4.0)
 *
 * Every pointer is an IsoArrow from the top of one thing to the top of another, above the labels on the
 * front faces. A node that is the end of the list has no outgoing arrow.
 */
const COLS = 12
const ROWS = 7
const NODE = { w: 1.3, d: 1.0, h: 0.7 }
const AT: Record<NodeId, { x: number; y: number }> = {
  a: { x: 3.4, y: 3.6 },
  b: { x: 6.2, y: 1.0 },
  c: { x: 9.6, y: 0.8 },
  d: { x: 9.0, y: 4.0 },
}
const topOf = (id: NodeId) => ({ x: AT[id].x + NODE.w / 2, y: AT[id].y + NODE.d / 2, z: NODE.h })

export function Scene({ step }: { step: Step }) {
  const { nodes, head, focus, wrote, cursor, found, hops } = step
  const sorted = [...nodes].sort((p, q) => AT[p.id].x + AT[p.id].y - (AT[q.id].x + AT[q.id].y))

  const tone = (id: NodeId): ShadeName =>
    id === cursor ? (found ? 'micro' : 'stack') : id === focus ? 'stack' : 'macro'

  let order = ''
  for (let n = head, guard = 0; n && guard < 5; guard++) {
    order += (order ? ' → ' : '') + n
    n = nodes.find((x) => x.id === n)?.next ?? null
  }

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.5)}
      className="h-auto w-full"
      role="img"
      aria-label={`head → ${order || 'null'}.${cursor ? ` node is at ${cursor}, ${hops} hop(s).` : ''}`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={2.8} y={0.3} w={8.8} d={6} tone="neutral" label="heap" />

      <IsoBlock key="var-head" at={{ x: 0.3, y: 0.4, z: 0 }} w={1.8} d={1} h={0.3} tone={wrote === 'head' ? 'stack' : 'neutral'} label="head" labelOn="top" />
      <AnimatePresence>
        {cursor && (
          <IsoBlock key="var-node" at={{ x: 0.3, y: 2.2, z: 0 }} w={1.8} d={1} h={0.3} tone="stack" label="node" labelOn="top" />
        )}
        {hops !== undefined && (
          <IsoBlock key="hops" at={{ x: 0.3, y: 4.0, z: 0 }} w={1.8} d={1} h={0.3} tone={found ? 'micro' : 'neutral'} label={`hops ${hops}`} labelOn="top" />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {sorted.map((n) => (
          <IsoBlock
            key={`node-${n.id}`}
            at={{ x: AT[n.id].x, y: AT[n.id].y, z: 0 }}
            w={NODE.w}
            d={NODE.d}
            h={NODE.h}
            tone={tone(n.id)}
            label={n.id}
            active={n.id === focus || n.id === cursor}
          />
        ))}
      </AnimatePresence>

      <AnimatePresence>
        {nodes.flatMap((n) =>
          n.next
            ? [
                <IsoArrow
                  key={`next-${n.id}-${n.next}`}
                  from={topOf(n.id)}
                  to={topOf(n.next)}
                  color={wrote === n.id ? shades.stack.left : shades.neutral.ink}
                  arc={1.1}
                />,
              ]
            : [],
        )}
        {head && (
          <IsoArrow
            key={`head-${head}`}
            from={{ x: 2.1, y: 0.9, z: 0.3 }}
            to={topOf(head)}
            color={wrote === 'head' ? shades.stack.left : shades.neutral.ink}
            arc={1.1}
          />
        )}
        {cursor && (
          <IsoArrow
            key={`cursor-${cursor}`}
            from={{ x: 2.1, y: 2.7, z: 0.3 }}
            to={topOf(cursor)}
            color={found ? shades.micro.left : shades.stack.left}
            arc={1.6}
          />
        )}
      </AnimatePresence>
    </svg>
  )
}
