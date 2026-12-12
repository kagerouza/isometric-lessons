import { AnimatePresence } from 'motion/react'
import { IsoArrow, IsoBlock, IsoGrid, IsoLink, IsoPad, IsoRing, shades, viewBoxFor, type ShadeName } from '../../../iso'
import type { NodeId, Step } from './steps'

/*
 * Floor plan (world units), 12 × 8. The document on the left, the shadow tree on the right; the gap at x ≈ 5.9 is the
 * shadow boundary.
 *
 *   document pad   x 0.3..5.6,  y 0.3..7.7
 *     document     x 0.6..3.2,  y 1.6..2.8    has the outer listener
 *     x-btn#host   x 1.4..4.0,  y 4.8..6.0
 *   shadow pad     x 6.2..11.7, y 0.3..7.7
 *     #shadow      x 6.5..9.1,  y 1.6..2.8    the inner listener
 *     button#inner x 7.3..9.9,  y 4.8..6.0    where the click starts
 *
 * The event is a thin plate floating just behind the node it is at (so it never covers the node's label), labelled with event.target as seen from there. Its path
 * is a chain of arrows between the nodes' right faces, so no arrow covers a label; it climbs from the front (inner)
 * to the back.
 */
const COLS = 12
const ROWS = 8
const NODE = { w: 2.6, d: 1.2, h: 0.55 }
const EVENT = { w: 4.6, d: 0.8, h: 0.25, z: 0.9 }

const NODES: Record<NodeId, { x: number; y: number; label: string; side: 'doc' | 'shadow' }> = {
  doc: { x: 0.6, y: 1.6, label: 'document', side: 'doc' },
  host: { x: 1.4, y: 4.8, label: 'x-btn#host', side: 'doc' },
  root: { x: 6.5, y: 1.6, label: '#shadow', side: 'shadow' },
  inner: { x: 7.3, y: 4.8, label: 'button#inner', side: 'shadow' },
}
const ORDER: NodeId[] = ['doc', 'host', 'root', 'inner']
const face = (id: NodeId) => ({ x: NODES[id].x + NODE.w + 0.05, y: NODES[id].y + NODE.d / 2, z: NODE.h / 2 })

export function Scene({ step }: { step: Step }) {
  const { event, path, blocked, focus, heard } = step
  const tone = (id: NodeId): ShadeName =>
    heard.includes(id) ? 'micro' : focus.includes(id) ? 'stack' : NODES[id].side === 'shadow' ? 'macro' : 'neutral'
  const ev = event && NODES[event.at]

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.8)}
      className="h-auto w-full"
      role="img"
      aria-label={`Event path: ${path.join(' → ') || 'none yet'}.${blocked ? ' The event stops at the shadow root.' : ''}${
        heard.length ? ` Heard by ${heard.join(' and ')}.` : ''
      }`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={0.3} y={0.3} w={5.3} d={7.4} tone="neutral" label="document" />
      <IsoPad x={6.2} y={0.3} w={5.5} d={7.4} tone="macro" label="shadow root" active />

      <IsoLink from={{ x: 1.9, y: 2.2 }} to={{ x: 2.7, y: 5.4 }} color={shades.neutral.edge} />
      <IsoLink from={{ x: 7.8, y: 2.2 }} to={{ x: 8.6, y: 5.4 }} color={shades.macro.left} />
      <IsoLink from={{ x: 4.0, y: 5.4 }} to={{ x: 6.5, y: 2.2 }} color={shades.macro.left} dashed />

      {ORDER.map((id) => {
        const n = NODES[id]
        return (
          <IsoBlock
            key={`node-${id}`}
            at={{ x: n.x, y: n.y, z: 0 }}
            w={NODE.w}
            d={NODE.d}
            h={NODE.h}
            tone={tone(id)}
            label={n.label}
            active={focus.includes(id)}
          />
        )
      })}

      {blocked && <IsoRing cx={5.9} cy={2.2} r={0.5} spinning={false} tone="alert" />}

      <AnimatePresence>
        {path.slice(1).map((id, i) => (
          <IsoArrow
            key={`hop-${path[i]}-${id}`}
            from={face(path[i])}
            to={face(id)}
            color={event?.composed === false ? shades.macro.left : shades.stack.left}
            arc={1.4}
          />
        ))}
      </AnimatePresence>

      <AnimatePresence>
        {event && ev && (
          <IsoBlock
            key="event"
            at={{ x: ev.x - 0.3, y: ev.y - 1.1, z: EVENT.z }}
            w={EVENT.w}
            d={EVENT.d}
            h={EVENT.h}
            tone={event.composed ? 'stack' : 'macro'}
            label={event.label}
            labelOn="top"
          />
        )}
      </AnimatePresence>
    </svg>
  )
}
