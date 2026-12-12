import { AnimatePresence } from 'motion/react'
import { IsoArrow, IsoBlock, IsoGrid, IsoPad, shades, viewBoxFor, type ShadeName } from '../../../iso'
import type { Line, Side, Step } from './steps'

/*
 * Floor plan (world units), 14 × 8. Client on the left, server on the right, the TCP connection between them.
 *
 *   client pad   x 0.2..6.2,  y 0.2..6.0   message lines as thin plates, top line at the back
 *   tcp lane     x 6.4..7.6,  y 0.2..6.0
 *   server pad   x 7.8..13.8, y 0.2..6.0
 *   notes        x 0.4 / 8.0 (w 5.6), y 7.15..7.85  one short note under the side it is about
 *
 * A line keeps its id when the message crosses, so the plates fly from one side to the other.
 * One text unit along x is ~36 px; a plate of w 5.6 holds the longest header (26 characters).
 */
const COLS = 14
const ROWS = 8
const SIDE_X: Record<Side, number> = { client: 0.4, server: 8.0 }
const PLATE = { w: 5.6, d: 0.55, h: 0.16 }
const ROW = (i: number) => 0.45 + i * 0.74

export function Scene({ step }: { step: Step }) {
  const { client, server, focus, sending, delivered, note } = step

  const placed = [
    ...client.map((l, i) => ({ l, side: 'client' as Side, i })),
    ...server.map((l, i) => ({ l, side: 'server' as Side, i })),
  ]
  const tone = (l: Line, side: Side): ShadeName => {
    if (focus.includes(l.id)) return 'stack'
    if (delivered && side === 'client') return 'micro'
    if (sending && ((sending === 'request' && side === 'server') || (sending === 'response' && side === 'client'))) return 'macro'
    return 'neutral'
  }

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 1.6)}
      className="h-auto w-full"
      role="img"
      aria-label={`Client holds ${client.length ? client.map((l) => l.text).join(', ') : 'nothing'}. Server holds ${
        server.length ? server.map((l) => l.text).join(', ') : 'nothing'
      }.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={0.2} y={0.2} w={6} d={5.8} tone="neutral" label="client" active={client.length > 0} />
      <IsoPad x={6.4} y={0.2} w={1.2} d={5.8} tone="macro" label="tcp" active={!!sending} />
      <IsoPad x={7.8} y={0.2} w={6} d={5.8} tone="neutral" label="server" active={server.length > 0} />

      <AnimatePresence>
        {placed.map(({ l, side, i }) => (
          <IsoBlock
            key={`line-${l.id}`}
            at={{ x: SIDE_X[side], y: ROW(i), z: 0 }}
            w={PLATE.w}
            d={PLATE.d}
            h={PLATE.h}
            tone={tone(l, side)}
            label={l.text}
            labelOn="top"
            active={focus.includes(l.id)}
            enterFrom={{ x: 0, y: 0, z: 1.2 }}
            exitTo={{ x: 0, y: 0, z: 1.2 }}
          />
        ))}
      </AnimatePresence>

      <AnimatePresence>
        {note && (
          <IsoBlock
            key={`note-${note.side}-${note.text}`}
            at={{ x: SIDE_X[note.side], y: 7.15, z: 0 }}
            w={PLATE.w}
            d={0.7}
            h={0.2}
            tone="neutral"
            label={note.text}
            labelOn="top"
            enterFrom={{ x: 0, y: 0.6, z: 0 }}
            exitTo={{ x: 0, y: 0.6, z: 0 }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {sending && (
          <IsoArrow
            key={`send-${sending}`}
            from={{ x: sending === 'request' ? 6.2 : 7.8, y: 3.1, z: 0.3 }}
            to={{ x: sending === 'request' ? 7.8 : 6.2, y: 3.1, z: 0.3 }}
            color={shades.macro.left}
            arc={1}
          />
        )}
      </AnimatePresence>
    </svg>
  )
}
