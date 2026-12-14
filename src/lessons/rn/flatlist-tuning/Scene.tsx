import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, IsoRing, viewBoxFor, type ShadeName } from '../../../iso'
import type { Plate, Step } from './steps'

/*
 * Floor plan (world units), 12 × 9. Three pads step (+3.8, −2.6) so they read nearly level on screen: the parent
 * screen's state on the left, the FlatList and its props in the middle, the rows on screen on the right.
 *
 *   parent  x 0.3..3.5   y 5.4..8.4   the screen's state, one plate each (w 2.8, ≤ 13 chars)
 *   list    x 4.1..7.7   y 2.8..7.0   FlatList's props and the fixes (w 3.2, ≤ 15 chars)
 *   rows    x 8.1..11.7  y 0.2..4.6   four visible rows and "+6 more" (w 3.2); rows rendered for nothing get a ring
 */
const COLS = 12
const ROWS = 9
const PARENT = { x: 0.3, y: 5.4 }
const LIST = { x: 4.1, y: 2.8 }
const ON_SCREEN = { x: 8.1, y: 0.2 }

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
  const { parent, list, rows } = step
  const lists = [
    { items: rows, at: ON_SCREEN, w: 3.2, gap: 0.88, first: 0.2 },
    { items: list, at: LIST, w: 3.2, gap: 1.0, first: 0.4 },
    { items: parent, at: PARENT, w: 2.8, gap: 0.76, first: 0.15 },
  ]
  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Screen state: ${parent.map((p) => p.label).join(', ') || 'nothing'}. FlatList: ${
        list.map((p) => `${p.label} (${p.state})`).join(', ') || 'nothing'
      }. Rows: ${rows.map((p) => `${p.label} (${p.state})`).join(', ') || 'none'}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={PARENT.x} y={PARENT.y} w={3.2} d={3} tone="macro" label="screen" active={parent.length > 0} />
      <IsoPad x={LIST.x} y={LIST.y} w={3.6} d={4.2} tone="stack" label="FlatList" active={list.length > 0} />
      <IsoPad x={ON_SCREEN.x} y={ON_SCREEN.y} w={3.6} d={4.4} tone="micro" label="rows" active={rows.length > 0} />

      {/* Back to front: rows, list, parent. Rings first, under the plates. */}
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
