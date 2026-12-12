import { AnimatePresence } from 'motion/react'
import { IsoArrow, IsoBlock, IsoGrid, IsoPad, shades, viewBoxFor, type ShadeName } from '../../../iso'
import type { BoxId, Plate, Step } from './steps'

/*
 * Floor plan (world units), 12 × 7. The page on the left seen from above, its paint order on the right.
 *
 *   root context      x 0.2..7.4,  y 0.2..6.8   the page
 *     main            x 0.6..7.0,  y 0.6..3.0   at the back, so its raised plate never hides header
 *     menu            x 3.4..6.6,  y 2.0..4.6   hangs out of header into main (the overlap is y 2.0..3.0)
 *     header          x 0.6..7.0,  y 3.6..6.0   at the front; rises to its rank when it forms a context
 *
 * The page is seen from below: its top edge (header) is at the front of the floor. That keeps every label in view.
 *   root paint order  x 8.0..11.8, y 0.2..6.8   the root context's direct members, first painted at the back
 *
 * A plate's height is its place in paint order: higher plates paint later and cover lower ones. Plates are
 * drawn lowest first (ties in document order), which is the order the browser paints them.
 */
const COLS = 12
const ROWS = 7

const FOOT: Record<BoxId, { x: number; y: number; w: number; d: number; h: number }> = {
  header: { x: 0.6, y: 3.6, w: 6.4, d: 2.4, h: 0.18 },
  menu: { x: 3.4, y: 2.0, w: 3.2, d: 2.6, h: 0.35 },
  main: { x: 0.6, y: 0.6, w: 6.4, d: 2.4, h: 0.18 },
}
const DOC_ORDER: BoxId[] = ['header', 'menu', 'main']
/** The point elementFromPoint probes, on the floor: the middle of the menu/main overlap. */
const PROBE = { x: 5, y: 2.5 }

export function Scene({ step }: { step: Step }) {
  const { focus, winner, lane } = step
  const plates: Record<BoxId, Plate> = { header: step.header, menu: step.menu, main: step.main }
  const tone = (id: BoxId): ShadeName =>
    id === winner ? 'micro' : id === focus ? 'stack' : plates[id].ctx ? 'macro' : 'neutral'
  const order = [...DOC_ORDER].sort((a, b) => plates[a].z - plates[b].z || DOC_ORDER.indexOf(a) - DOC_ORDER.indexOf(b))
  const win = winner ? plates[winner].z + FOOT[winner].h : 0

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 3.6)}
      className="h-auto w-full"
      role="img"
      aria-label={`Root paint order: ${lane.map((l) => l.label).join(', ')}.${
        winner ? ` At the overlap, ${winner} is on top.` : ''
      }`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={0.2} y={0.2} w={7.2} d={6.6} tone="neutral" label="root context" />
      <IsoPad x={8} y={0.2} w={3.8} d={6.6} tone="macro" label="root paint order" />

      {order.map((id) => {
        const f = FOOT[id]
        const p = plates[id]
        return (
          <IsoBlock
            key={`page-${id}`}
            at={{ x: f.x, y: f.y, z: p.z }}
            w={f.w}
            d={f.d}
            h={f.h}
            tone={tone(id)}
            label={p.label}
            labelOn="top"
            active={id === focus || id === winner}
          />
        )
      })}

      <AnimatePresence>
        {winner && (
          <IsoArrow
            key={`probe-${winner}-${win}`}
            from={{ x: PROBE.x, y: PROBE.y, z: win + 1.4 }}
            to={{ x: PROBE.x, y: PROBE.y, z: win + 0.05 }}
            color={shades.neutral.ink}
            arc={0}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {lane.map((l, i) => (
          <IsoBlock
            key={`lane-${l.id}`}
            at={{ x: 8.1, y: 0.6 + i * 2, z: 0 }}
            w={3.6}
            d={1.4}
            h={0.3}
            tone={l.id === winner ? 'micro' : l.id === focus ? 'stack' : 'macro'}
            label={`${i + 1}  ${l.label}`}
            labelOn="top"
            enterFrom={{ x: -3, y: 0, z: 1 }}
            exitTo={{ x: -3, y: 0, z: 1 }}
          />
        ))}
      </AnimatePresence>
    </svg>
  )
}
