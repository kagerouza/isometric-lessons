import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, IsoRing, viewBoxFor, type ShadeName } from '../../../iso'
import type { Plate, Step } from './steps'

/*
 * Floor plan (world units), 12 × 9. Three pads step (+3.8, −2.6) so they read nearly level on screen: the main
 * process on the left, the IPC channel (structured clone) in the middle, the page's renderer process on the right.
 *
 *   main    x 0.3..3.5   y 5.4..8.4   the values main holds, one plate each (w 2.8, ≤ 13 chars)
 *   clone   x 4.1..7.7   y 2.8..7.0   what is crossing this step (w 3.2, ≤ 15 chars)
 *   page    x 8.1..11.7  y 0.2..4.6   what the page received (w 3.2, ≤ 15 chars); lost or changed values get a ring
 */
const COLS = 12
const ROWS = 9
const MAIN = { x: 0.3, y: 5.4 }
const CLONE = { x: 4.1, y: 2.8 }
const PAGE = { x: 8.1, y: 0.2 }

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
  const { main, clone, page } = step
  const lists = [
    { items: page, at: PAGE, w: 3.2, gap: 0.88, first: 0.2 },
    { items: clone, at: CLONE, w: 3.2, gap: 1.0, first: 0.4 },
    { items: main, at: MAIN, w: 2.8, gap: 0.76, first: 0.15 },
  ]
  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Main holds: ${main.map((p) => p.label).join(', ') || 'nothing'}. Crossing: ${
        clone.map((p) => `${p.label} (${p.state})`).join(', ') || 'nothing'
      }. Page received: ${page.map((p) => `${p.label} (${p.state})`).join(', ') || 'nothing'}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={MAIN.x} y={MAIN.y} w={3.2} d={3} tone="macro" label="main" active={main.length > 0} />
      <IsoPad x={CLONE.x} y={CLONE.y} w={3.6} d={4.2} tone="stack" label="structured clone" active={clone.some((p) => p.state === 'run')} />
      <IsoPad x={PAGE.x} y={PAGE.y} w={3.6} d={4.4} tone="micro" label="page" active={page.length > 0} />

      {/* Back to front: page, clone, main. Rings first, under the plates. */}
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
