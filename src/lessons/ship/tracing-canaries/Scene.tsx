import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, IsoRing, viewBoxFor, type ShadeName } from '../../../iso'
import type { Piece, Step } from './steps'

/*
 * Floor plan (world units), 13 × 9. Three pads step (+4.2, −2.6) so they read nearly level on screen. In the trace
 * steps they are the gateway, orders and payments services (what each received in traceparent, then its span); in the
 * canary steps the same pads are the router, v1 and v2 (requests sent, failures, the decision).
 *
 *   left    x 0.3..3.9   y 5.4..8.8   up to 3 plates (w 3.2), 1.0 apart
 *   middle  x 4.5..8.1   y 2.8..7.0   up to 3 plates (w 3.2), 1.1 apart
 *   right   x 8.7..12.3  y 0.2..4.6   up to 3 plates (w 3.2), 1.1 apart; failures get a ring (drawn first)
 */
const COLS = 13
const ROWS = 9
const LEFT = { x: 0.3, y: 5.4 }
const MID = { x: 4.5, y: 2.8 }
const RIGHT = { x: 8.7, y: 0.2 }

const TONE: Record<Piece['state'], ShadeName> = {
  run: 'stack',
  rest: 'macro',
  good: 'micro',
  bad: 'webapi',
  off: 'neutral',
}
const NAMES = {
  trace: ['gateway', 'orders', 'payments'],
  canary: ['router', 'v1', 'v2 (canary)'],
} as const
const fromLeft = { x: -4.2, y: 2.6, z: 0.6 }
const lift = { x: 0, y: 0, z: 1 }
const describe = (ps: Piece[]) => ps.map((p) => `${p.label} (${p.state})`).join(', ') || 'empty'

export function Scene({ step }: { step: Step }) {
  const { left, mid, right, mode } = step
  const [l, m, r] = NAMES[mode]
  const lists = [
    { items: right, at: RIGHT, gap: 1.1, first: 0.4 },
    { items: mid, at: MID, gap: 1.1, first: 0.4 },
    { items: left, at: LEFT, gap: 1.0, first: 0.35 },
  ]
  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.2)}
      className="h-auto w-full"
      role="img"
      aria-label={`${l}: ${describe(left)}. ${m}: ${describe(mid)}. ${r}: ${describe(right)}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={LEFT.x} y={LEFT.y} w={3.6} d={3.4} tone="macro" label={l} active={left.some((p) => p.state === 'run')} />
      <IsoPad x={MID.x} y={MID.y} w={3.6} d={4.2} tone="stack" label={m} active={mid.some((p) => p.state === 'run')} />
      <IsoPad x={RIGHT.x} y={RIGHT.y} w={3.6} d={4.4} tone="micro" label={r} active={right.some((p) => p.state === 'run')} />

      {/* Back to front: right, middle, left. Rings first, under the plates. */}
      {lists.map(({ items, at, gap, first }) =>
        items.map((p, i) =>
          p.state === 'bad' ? (
            <IsoRing
              key={`ring-${p.id}`}
              cx={at.x + 1.8}
              cy={at.y + first + i * gap + 0.38}
              r={0.9}
              spinning={false}
              tone="alert"
            />
          ) : null,
        ),
      )}
      {lists.map(({ items, at, gap, first }, k) => (
        <AnimatePresence key={k} mode="popLayout">
          {items.map((p, i) => (
            <IsoBlock
              key={p.id}
              at={{ x: at.x + 0.2, y: at.y + first + i * gap, z: 0 }}
              w={3.2}
              d={0.75}
              h={p.state === 'bad' ? 0.35 : 0.2}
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
