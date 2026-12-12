import { AnimatePresence, motion } from 'motion/react'
import { FLOOR_TEXT_X, IsoBlock, IsoGrid, IsoPad, shades, toIso, viewBoxFor } from '../../../iso'
import type { Item, Step } from './steps'

/*
 * Floor plan (world units), 8 × 6. 1 unit across = 100 px of the grid; one row of cells = one 50 px row.
 *
 *   track ruler   x 0.5..7.5,  y 0.3..1.1   one sky plate per column track (and the free space while it waits)
 *   grid          x 0.4..7.6,  y 1.4..4.6   the 700 px grid seen from above; label in front at y ≈ 5.2
 *     row 1       y 1.5..2.4   a b c
 *     row 2       y 2.5..3.4   d e (hole)
 *     row 3       y 3.5..4.4   w (span 2) f
 *
 * Columns line up under their tracks on the ruler, so a track's width is the width of every cell below it.
 * Everything is a thin plate at z 0: nothing rises, so nothing hides a label.
 */
const COLS = 8
const ROWS = 6
const RULER_Y = 0.3
const GRID_Y = 1.5
const ROW_D = 1
const INSET = 0.06

export function Scene({ step }: { step: Step }) {
  const { tracks, items, hole } = step
  const cols = (['t1', 't2', 't3'] as const).map((id) => tracks.find((t) => t.id === id))
  const cellX = (col: number, span = 1) => {
    const first = cols[col]
    const last = cols[col + span - 1]
    if (!first || !last) return null
    return { x: first.x, w: last.x + last.w - first.x }
  }
  const place = (it: Item) => {
    const c = cellX(it.col, it.span)
    return c && { x: c.x + INSET, y: GRID_Y + it.row * ROW_D + INSET, w: c.w - 2 * INSET, d: ROW_D - 2 * INSET }
  }
  const holeBox = hole ? cellX(hole.col) : null
  const holeText = holeBox && hole ? toIso({ x: holeBox.x + 0.25, y: GRID_Y + hole.row * ROW_D + 0.5 }) : null
  const widths = cols.map((t) => (t ? Math.round(t.w * 100) : '?')).join(', ')

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 1.2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Column tracks: ${tracks.map((t) => t.label).join(', ')}. Placed items: ${
        items.map((i) => i.id).join(', ') || 'none'
      }.${hole ? ' One cell in row 2 stays empty.' : ''} Track widths ${widths}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={0.4} y={1.4} w={7.2} d={3.2} tone="neutral" label="grid · 700px" />

      <AnimatePresence>
        {tracks.map((t) => (
          <IsoBlock
            key={`track-${t.id}`}
            at={{ x: t.x, y: RULER_Y, z: 0 }}
            w={t.w - 0.08}
            d={0.8}
            h={0.15}
            tone={t.tone}
            label={t.label}
            labelOn="top"
            active={t.tone === 'stack'}
            enterFrom={{ x: 0, y: 0, z: 1 }}
            exitTo={{ x: 0, y: 0, z: 1 }}
          />
        ))}
      </AnimatePresence>

      <AnimatePresence>
        {holeBox && hole && holeText && (
          <motion.g key="hole" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <IsoPad
              x={holeBox.x + INSET}
              y={GRID_Y + hole.row * ROW_D + INSET}
              w={holeBox.w - 2 * INSET}
              d={ROW_D - 2 * INSET}
              tone="webapi"
              active
            />
            <g transform={`translate(${holeText.sx} ${holeText.sy})`}>
              <text
                transform={FLOOR_TEXT_X}
                fill={shades.webapi.left}
                fontFamily="var(--font-mono)"
                fontSize={11}
                fontWeight={600}
                letterSpacing="0.08em"
                dominantBaseline="central"
              >
                HOLE
              </text>
            </g>
          </motion.g>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {items.map((it) => {
          const p = place(it)
          if (!p) return null
          return (
            <IsoBlock
              key={`cell-${it.id}`}
              at={{ x: p.x, y: p.y, z: 0 }}
              w={p.w}
              d={p.d}
              h={0.15}
              tone={it.tone}
              label={it.id}
              labelOn="top"
              active={it.tone === 'stack'}
              enterFrom={{ x: 0, y: 0, z: 1.5 }}
            />
          )
        })}
      </AnimatePresence>
    </svg>
  )
}
