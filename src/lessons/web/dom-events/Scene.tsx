import { AnimatePresence } from 'motion/react'
import { IsoArrow, IsoBlock, IsoGrid, IsoLink, IsoPad, IsoRing, shades, viewBoxFor, type ShadeName } from '../../../iso'
import type { Hop, NodeId, Step } from './steps'

/*
 * Floor plan (world units), 12 × 7. window at the back, the document's tree in front of it (React-course layout:
 * siblings level with each other, deeper levels further forward), the event and location.hash on the right.
 *
 *   window          x 0.5..2.9,  y 0.4..1.4
 *   document pad    x 0.3..8.6,  y 1.8..6.6
 *     document      x 0.5..2.9,  y 2.0..3.0
 *     ul            x 0.5..2.9,  y 3.6..4.6
 *     a#keep        x 3.2..5.6,  y 3.6..4.6
 *     a#stop        x 5.9..8.3,  y 3.6..4.6
 *     li one        x 0.5..2.9,  y 5.2..6.2
 *     li two        x 3.2..5.6,  y 5.2..6.2   added later (delegation)
 *   event plate     x 6.2..11.8, y 0.4..1.2   the event, its phase, where it is now
 *   hash plate      x 8.8..11.8, y 5.3..6.1   location.hash: the default action's result
 *
 * Path arrows run between right faces (capture slightly behind, bubble slightly in front), so no arrow covers a label.
 */
const COLS = 12
const ROWS = 7
const NODE = { w: 2.4, d: 1.0, h: 0.5 }

const NODES: Record<NodeId, { x: number; y: number; label: string }> = {
  win: { x: 0.5, y: 0.4, label: 'window' },
  doc: { x: 0.5, y: 2.0, label: 'document' },
  ul: { x: 0.5, y: 3.6, label: 'ul' },
  keep: { x: 3.2, y: 3.6, label: 'a#keep' },
  stop: { x: 5.9, y: 3.6, label: 'a#stop' },
  li1: { x: 0.5, y: 5.2, label: 'li one' },
  li2: { x: 3.2, y: 5.2, label: 'li two' },
}
const ORDER: NodeId[] = ['win', 'doc', 'ul', 'keep', 'stop', 'li1', 'li2']
const EDGES: [NodeId, NodeId][] = [
  ['win', 'doc'],
  ['doc', 'ul'],
  ['doc', 'keep'],
  ['doc', 'stop'],
  ['ul', 'li1'],
  ['ul', 'li2'],
]
const centre = (id: NodeId) => ({ x: NODES[id].x + NODE.w / 2, y: NODES[id].y + NODE.d / 2 })
const face = (id: NodeId, kind: Hop['kind']) => ({
  x: NODES[id].x + NODE.w + 0.05,
  y: NODES[id].y + (kind === 'capture' ? 0.3 : 0.7),
  z: NODE.h / 2,
})

export function Scene({ step }: { step: Step }) {
  const { li2, event, focus, heard, waiting, hops, stopped, hash } = step
  const tone = (id: NodeId): ShadeName =>
    focus.includes(id)
      ? 'stack'
      : stopped === id
        ? 'webapi'
        : heard.includes(id)
          ? 'micro'
          : waiting.includes(id)
            ? 'macro'
            : 'neutral'
  const shown = ORDER.filter((id) => id !== 'li2' || li2)

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.4)}
      className="h-auto w-full"
      role="img"
      aria-label={`${event ? `Event: ${event}.` : 'No event in flight.'}${
        heard.length ? ` Listeners that ran: ${heard.join(', ')}.` : ''
      }${stopped ? ` Propagation stopped before ${stopped}.` : ''} ${hash.label}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={0.3} y={1.8} w={8.3} d={4.8} tone="neutral" label="document" />

      {EDGES.filter(([, to]) => to !== 'li2' || li2).map(([from, to]) => (
        <IsoLink key={`edge-${from}-${to}`} from={centre(from)} to={centre(to)} color={shades.neutral.edge} />
      ))}

      <AnimatePresence>
        {shown.map((id) => {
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
              enterFrom={{ x: 0, y: 0, z: 1.5 }}
            />
          )
        })}
      </AnimatePresence>

      {stopped && (
        <IsoRing cx={NODES[stopped].x + NODE.w + 0.3} cy={NODES[stopped].y + 0.5} r={0.4} spinning={false} tone="alert" />
      )}

      <IsoBlock
        key="hash"
        at={{ x: 8.8, y: 5.3, z: 0 }}
        w={3.0}
        d={0.8}
        h={0.22}
        tone={hash.tone}
        label={hash.label}
        labelOn="top"
      />

      <AnimatePresence>
        {event && (
          <IsoBlock
            key="event"
            at={{ x: 6.2, y: 0.4, z: 0 }}
            w={5.6}
            d={0.8}
            h={0.25}
            tone="stack"
            label={event}
            labelOn="top"
            active
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {hops.map((h) => (
          <IsoArrow
            key={`hop-${h.kind}-${h.from}-${h.to}`}
            from={face(h.from, h.kind)}
            to={face(h.to, h.kind)}
            color={h.kind === 'capture' ? shades.stack.left : shades.micro.left}
            arc={h.kind === 'capture' ? 0.6 : 1.2}
          />
        ))}
      </AnimatePresence>
    </svg>
  )
}
