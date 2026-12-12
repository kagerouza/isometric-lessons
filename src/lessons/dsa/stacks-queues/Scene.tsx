import { AnimatePresence } from 'motion/react'
import { FLOOR_TEXT_X, IsoArrow, IsoBlock, IsoGrid, IsoPad, floor, shades, toIso, viewBoxFor, type ShadeName } from '../../../iso'
import type { Row, Slot, Step } from './steps'

/*
 * Floor plan (world units), 10 × 9. Three arrays, one per row, each a row of four slot pads along +x.
 *
 *   stack     slots x 0.3 + i × 1.45 (w 1.25), y 0.4..1.7   name printed to the right, x 6.3
 *   queue     same slots,                        y 3.0..4.3
 *   ring      same slots,                        y 5.6..6.9   head marker plate in front, y 7.6..8.2 (in front of the slot numbers)
 *   moves     x 6.3..9.7, y 7.6..8.45          the moves counter, right of the ring's slot numbers
 *
 * A value keeps its id (`queue-b`) while it slides between slots, so a shift is visible as motion.
 */
const COLS = 10
const ROWS = 9
const PAD_X = (i: number) => 0.3 + i * 1.45
const ROW_Y: Record<Row, number> = { stack: 0.4, queue: 3.0, ring: 5.6 }
const ROW_NAME: Record<Row, string> = { stack: 'stack · pop', queue: 'queue · shift', ring: 'ring buffer' }
const BLOCK = { w: 1.05, d: 0.9, h: 0.7 }

function RowName({ row, active }: { row: Row; active: boolean }) {
  const at = toIso({ x: 6.3, y: ROW_Y[row] + 0.85 })
  return (
    <g transform={`translate(${at.sx} ${at.sy})`}>
      <text
        transform={FLOOR_TEXT_X}
        fill={active ? shades.stack.left : floor.label}
        fontFamily="var(--font-mono)"
        fontSize={11}
        fontWeight={600}
        letterSpacing="0.08em"
      >
        {ROW_NAME[row].toUpperCase()}
      </text>
    </g>
  )
}

export function Scene({ step }: { step: Step }) {
  const { head, row, focus, moved = [], stale = [], wrap, moves } = step
  const rows: Record<Row, Slot[]> = { stack: step.stack, queue: step.queue, ring: step.ring }

  const tone = (id: string): ShadeName => {
    if (id === focus) return 'stack'
    if (moved.includes(id)) return 'webapi'
    if (stale.includes(id)) return 'neutral'
    return 'macro'
  }

  const blocks = (Object.keys(rows) as Row[]).flatMap((r) =>
    rows[r].flatMap((slot, i) => (slot ? [{ ...slot, x: PAD_X(i) + 0.1, y: ROW_Y[r] + 0.2 }] : [])),
  )

  const describe = (r: Row) => rows[r].map((sl) => sl?.v ?? '_').join(' ')

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 3)}
      className="h-auto w-full"
      role="img"
      aria-label={`stack: ${describe('stack')}. queue: ${describe('queue')}. ring: ${describe('ring')}${
        head !== undefined ? `, head ${head}` : ''
      }. moves: ${moves}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />

      {(Object.keys(rows) as Row[]).map((r) =>
        rows[r].map((_, i) => (
          <IsoPad
            key={`pad-${r}-${i}`}
            x={PAD_X(i)}
            y={ROW_Y[r]}
            w={1.25}
            d={1.3}
            tone={r === 'ring' && i === head ? 'stack' : 'macro'}
            label={String(i)}
            active={r === row}
          />
        )),
      )}
      {(Object.keys(rows) as Row[]).map((r) => (
        <RowName key={`name-${r}`} row={r} active={r === row} />
      ))}

      <AnimatePresence>
        {blocks.map((b) => (
          <IsoBlock
            key={b.id}
            at={{ x: b.x, y: b.y, z: 0 }}
            w={BLOCK.w}
            d={BLOCK.d}
            h={BLOCK.h}
            tone={tone(b.id)}
            label={b.v}
            active={b.id === focus}
          />
        ))}
      </AnimatePresence>

      <AnimatePresence>
        {head !== undefined && (
          <IsoBlock
            key="head"
            at={{ x: PAD_X(head) + 0.1, y: ROW_Y.ring + 2.0, z: 0 }}
            w={1.05}
            d={0.6}
            h={0.12}
            tone="stack"
            label="head"
            labelOn="top"
          />
        )}
      </AnimatePresence>

      <IsoBlock key="moves" at={{ x: 6.3, y: 7.6, z: 0 }} w={3.4} d={0.85} h={0.3} tone={moves > 0 ? 'webapi' : 'neutral'} label={`moves: ${moves}`} />

      <AnimatePresence>
        {wrap && (
          <IsoArrow
            key="wrap"
            from={{ x: PAD_X(3) + 0.6, y: ROW_Y.ring + 0.6, z: BLOCK.h + 0.2 }}
            to={{ x: PAD_X(0) + 0.6, y: ROW_Y.ring + 0.6, z: BLOCK.h + 0.1 }}
            color={shades.stack.left}
            arc={1.6}
          />
        )}
      </AnimatePresence>
    </svg>
  )
}
