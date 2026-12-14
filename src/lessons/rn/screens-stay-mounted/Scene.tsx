import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, IsoRing, viewBoxFor, type ShadeName } from '../../../iso'
import type { Plate, Step } from './steps'

/*
 * Floor plan (world units), 12 × 9. Three pads step (+3.8, −2.6) so they read nearly level on screen: the screens in
 * the stack on the left, the list screen's interval in the middle, the requests it sends on the right.
 * 
 *   stack     x 0.3..3.5   y 5.4..8.4   one plate per mounted screen (w 2.8, ≤ 13 chars)
 *   timers    x 4.1..7.7   y 2.8..7.0   the polling interval (w 3.2, ≤ 15 chars)
 *   requests  x 8.1..11.7  y 0.2..4.6   polls counted this step (w 3.2); polls for a covered screen get a ring
 */
const COLS = 12
const ROWS = 9
const LEFT = { x: 0.3, y: 5.4 }
const MID = { x: 4.1, y: 2.8 }
const RIGHT = { x: 8.1, y: 0.2 }

const TONE: Record<Plate['state'], ShadeName> = {
  run: 'stack',
  held: 'macro',
  ok: 'micro',
  lost: 'webapi',
  off: 'neutral',
}
const fromLeft = { x: -3.8, y: 2.6, z: 0.6 }
const lift = { x: 0, y: 0, z: 1 }
const tall = (p: Plate) => (p.state === 'lost' ? 0.28 : 0.18)

export function Scene({ step }: { step: Step }) {
  const { left, mid, right } = step
  const lists = [
    { items: right, at: RIGHT, w: 3.2, gap: 0.88, first: 0.2 },
    { items: mid, at: MID, w: 3.2, gap: 1.0, first: 0.4 },
    { items: left, at: LEFT, w: 2.8, gap: 0.76, first: 0.15 },
  ]
  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.2)}
      className="h-auto w-full"
      role="img"
      aria-label={`stack: ${left.map((p) => `${p.label} (${p.state})`).join(', ') || 'empty'}. timers: ${mid.map((p) => `${p.label} (${p.state})`).join(', ') || 'empty'}. requests: ${right.map((p) => `${p.label} (${p.state})`).join(', ') || 'empty'}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={LEFT.x} y={LEFT.y} w={3.2} d={3} tone="macro" label="stack" active={left.length > 0} />
      <IsoPad x={MID.x} y={MID.y} w={3.6} d={4.2} tone="stack" label="timers" active={mid.length > 0} />
      <IsoPad x={RIGHT.x} y={RIGHT.y} w={3.6} d={4.4} tone="micro" label="requests" active={right.length > 0} />

      {/* Back to front: right, middle, left. Rings first, under the plates. */}
      {lists.map(({ items, at, w, gap, first }) =>
        items.map((p, i) =>
          p.state === 'lost' ? (
            <IsoRing
              key={`ring-${p.id}`}
              cx={at.x + 0.2 + w / 2}
              cy={at.y + first + i * gap + 0.35}
              r={0.8}
              spinning={false}
              tone="alert"
            />
          ) : null,
        ),
      )}
      {lists.map(({ items, at, w, gap, first }, k) => (
        <AnimatePresence key={k} mode="popLayout">
          {items.map((p, i) => (
            <IsoBlock
              key={p.id}
              at={{ x: at.x + 0.2, y: at.y + first + i * gap, z: 0 }}
              w={w}
              d={0.58}
              h={tall(p)}
              tone={TONE[p.state]}
              label={p.label}
              labelOn="top"
              active={p.state === 'run'}
              enterFrom={fromLeft}
              exitTo={lift}
            />
          ))}
        </AnimatePresence>
      ))}
    </svg>
  )
}
