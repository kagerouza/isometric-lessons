import { AnimatePresence } from 'motion/react'
import { IsoArrow, IsoBlock, IsoGrid, IsoPad, IsoRing, shades, viewBoxFor, type ShadeName } from '../../../iso'
import type { Col, Item, Step } from './steps'

/*
 * Floor plan (world units), 10 × 8. The main thread on the left, the worker on the right; the gap between the two
 * pads (x ≈ 3.7) is the thread boundary that only messages cross.
 *
 *   main thread pad   x 0.3..3.1,  y 0.3..7.7   the page's values in one column at x 0.6
 *   worker pad        x 4.3..9.4,  y 0.3..7.7   column a (x 4.6): copies from the first message,
 *                                                column b (x 7.1): copies from the second, plus the moved buffer
 *   rows              y 0.6 + row × 1.5          when, tags, point, buf, fn
 *
 * Values are thin plates with the label on top: a taller block would hide the plate behind it in the same column.
 *
 * A copy is a new block that flies in from the original's place; a transferred buffer keeps its id and moves.
 * An emptied buffer is a flat slate plate left behind on the main side.
 */
const COLS = 10
const ROWS = 8
const COL_X: Record<Col, number> = { main: 0.6, a: 4.6, b: 7.1 }
const rowY = (row: number) => 0.6 + row * 1.5
const BLOCK = { w: 2.0, d: 0.8, h: 0.3 }
const BORDER_X = 3.7

export function Scene({ step }: { step: Step }) {
  const { items, blocked, arrived } = step
  const tone = (i: Item): ShadeName =>
    i.state === 'focus'
      ? 'stack'
      : i.state === 'ok'
        ? 'micro'
        : i.state === 'lost'
          ? 'webapi'
          : i.state === 'ghost' || i.col === 'main'
            ? 'neutral'
            : 'macro'
  // Back to front: lower x + y first.
  const sorted = [...items].sort((p, q) => COL_X[p.col] + rowY(p.row) - (COL_X[q.col] + rowY(q.row)))
  const fn = items.find((i) => i.id === 'fn')

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.4)}
      className="h-auto w-full"
      role="img"
      aria-label={`Main thread holds ${items
        .filter((i) => i.col === 'main')
        .map((i) => i.label)
        .join(', ') || 'nothing yet'}; the worker holds ${items
        .filter((i) => i.col !== 'main')
        .map((i) => i.label)
        .join(', ') || 'nothing yet'}.${blocked ? ' A function was refused at the boundary.' : ''}`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={0.3} y={0.3} w={2.8} d={7.4} tone="neutral" label="main thread" />
      <IsoPad x={4.3} y={0.3} w={5.1} d={7.4} tone="macro" label="worker" active={!!arrived} />

      <AnimatePresence>
        {sorted.map((i) => {
          const ghost = i.state === 'ghost'
          // A copy flies in from where the original sits on the main side.
          const dx = COL_X.main - COL_X[i.col]
          return (
            <IsoBlock
              key={`item-${i.id}`}
              at={{ x: COL_X[i.col], y: rowY(i.row), z: 0 }}
              w={BLOCK.w}
              d={BLOCK.d}
              h={ghost ? 0.1 : BLOCK.h}
              tone={tone(i)}
              label={i.label}
              labelOn="top"
              enterFrom={i.col === 'main' ? undefined : { x: dx, y: 0, z: 1 }}
              exitTo={{ x: 0, y: 0, z: 1 }}
              active={i.state === 'focus'}
            />
          )
        })}
      </AnimatePresence>

      {blocked && <IsoRing cx={BORDER_X} cy={rowY(4) + BLOCK.d / 2} r={0.4} spinning={false} tone="alert" />}
      <AnimatePresence>
        {blocked && fn && (
          <IsoArrow
            key="refused"
            from={{ x: COL_X.main + BLOCK.w, y: rowY(4) + BLOCK.d / 2, z: BLOCK.h / 2 }}
            to={{ x: BORDER_X - 0.4, y: rowY(4) + BLOCK.d / 2, z: 0.2 }}
            color={shades.webapi.left}
            arc={0.6}
          />
        )}
      </AnimatePresence>
    </svg>
  )
}
