import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, IsoRing, viewBoxFor, type ShadeName } from '../../../iso'
import type { Piece, Step } from './steps'

/*
 * Floor plan (world units), 12 × 9. Three pads step (+3.8, −2.6) so they read nearly level on screen:
 * the orders service on the left, the stock service it calls in the middle, the queue's email worker on the right. Each plate is one log line, labelled with the id it was logged under.
 *
 *   left    x 0.3..3.5   y 5.4..8.4   up to 3 plates, 1.0 apart
 *   middle  x 4.1..7.7   y 2.8..7.0   up to 4 plates, 1.0 apart
 *   right   x 8.1..11.7  y 0.2..4.6   up to 4 plates, 1.1 apart; bad plates get a ring (drawn first)
 */
const COLS = 12
const ROWS = 9
const LEFT = { x: 0.3, y: 5.4 }
const MID = { x: 4.1, y: 2.8 }
const RIGHT = { x: 8.1, y: 0.2 }

const TONE: Record<Piece['state'], ShadeName> = {
  run: 'stack',
  rest: 'macro',
  good: 'micro',
  bad: 'webapi',
  off: 'neutral',
}
const fromLeft = { x: -3.8, y: 2.6, z: 0.6 }
const lift = { x: 0, y: 0, z: 1 }
const tall = (p: Piece) => (p.state === 'bad' ? 0.35 : 0.2)
const describe = (ps: Piece[]) => ps.map((p) => `${p.label} (${p.state})`).join(', ') || 'empty'

export function Scene({ step }: { step: Step }) {
  const { orders, stock, worker } = step
  const lists = [
    { items: orders, at: LEFT, w: 2.8, gap: 1.0, first: 0.3 },
    { items: stock, at: MID, w: 3.2, gap: 1.0, first: 0.4 },
    { items: worker, at: RIGHT, w: 3.2, gap: 1.1, first: 0.3 },
  ]
  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.2)}
      className="h-auto w-full"
      role="img"
      aria-label={`orders: ${describe(orders)}. stock: ${describe(stock)}. email worker: ${describe(worker)}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={LEFT.x} y={LEFT.y} w={3.2} d={3} tone="macro" label="orders" active={orders.length > 0} />
      <IsoPad x={MID.x} y={MID.y} w={3.6} d={4.2} tone="stack" label="stock" active={stock.some((p) => p.state === 'run')} />
      <IsoPad x={RIGHT.x} y={RIGHT.y} w={3.6} d={4.4} tone="micro" label="email worker" active={worker.length > 0} />

      {/* Back to front: right, middle, left. Rings first, under the plates. */}
      {[...lists].reverse().map(({ items, at, w, gap, first }) =>
        items.map((p, i) =>
          p.state === 'bad' ? (
            <IsoRing
              key={`ring-${p.id}`}
              cx={at.x + 0.2 + w / 2}
              cy={at.y + first + i * gap + 0.4}
              r={0.85}
              spinning={false}
              tone="alert"
            />
          ) : null,
        ),
      )}
      {[...lists].reverse().map(({ items, at, w, gap, first }, k) => (
        <AnimatePresence key={k} mode="popLayout">
          {items.map((p, i) => (
            <IsoBlock
              key={p.id}
              at={{ x: at.x + 0.2, y: at.y + first + i * gap, z: 0 }}
              w={w}
              d={0.75}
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
