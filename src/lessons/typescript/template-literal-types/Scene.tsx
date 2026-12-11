import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoLink, shades, viewBoxFor, type ShadeName } from '../../../iso'
import type { Cell, CellState, Step } from './steps'

/*
 * Floor plan (world units). Two rows on the floor's anti-diagonal (x + 2.4, y - 2.4 per cell),
 * so each row sits level on screen. The plate at the back shows the template being evaluated;
 * the back row holds union members or pieces of a string, the front row (+2.8, +2.8) the
 * strings that come out. Links show which pieces each output was built from.
 *
 *   template plate  centre (3.6, 2.2), w 6.4
 *   input row       centred on (6.0, 6.0), up to 4 cells
 *   output row      centred on (8.8, 8.8), up to 4 cells
 */
const COLS = 14
const ROWS = 13.2
const BLOCK = { w: 3, d: 1.2, h: 0.55 }
const PLATE = { w: 6.4, d: 1.2, h: 0.25 }
const GAP = 2.4
const FORWARD = 2.8
const ROW_A = { x: 6.0, y: 6.0 }
const ROW_B = { x: ROW_A.x + FORWARD, y: ROW_A.y + FORWARD }
const HEAD = { x: 3.6, y: 2.2 }

const toneOf: Record<CellState, ShadeName> = {
  in: 'macro',
  focus: 'stack',
  result: 'micro',
  error: 'webapi',
  drop: 'neutral',
}

const corner = (c: { x: number; y: number }, s: { w: number; d: number }) => ({ x: c.x - s.w / 2, y: c.y - s.d / 2, z: 0 })
/** Centre of cell i of n in a row: spread along the anti-diagonal around the row's centre. */
const at = (row: { x: number; y: number }, i: number, n: number) => {
  const k = (i - (n - 1) / 2) * GAP
  return { x: row.x + k, y: row.y - k }
}

export function Scene({ step }: { step: Step }) {
  const { a, b } = step
  const aCentre = new Map(a.map((cell, i) => [cell.id, at(ROW_A, i, a.length)]))
  const describe = (cells: Cell[]) => cells.map((x) => `${x.label} (${x.state})`).join(', ') || 'empty'

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2)}
      className="h-auto w-full"
      role="img"
      aria-label={`${step.head}. Input: ${describe(a)}. Output: ${describe(b)}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />

      {/* Links first, so the blocks cover their ends. */}
      <AnimatePresence>
        {b.flatMap((cell, i) =>
          (cell.from ?? []).flatMap((src) => {
            const from = aCentre.get(src)
            if (!from) return []
            return [
              <IsoLink
                key={`link-${src}-${cell.id}`}
                from={{ ...from, z: 0 }}
                to={{ ...at(ROW_B, i, b.length), z: 0 }}
                color={shades[toneOf[cell.state]].left}
              />,
            ]
          }),
        )}
      </AnimatePresence>

      <IsoBlock at={corner(HEAD, PLATE)} {...PLATE} tone="stack" label={step.head} labelOn="top" />

      <AnimatePresence>
        {a.map((cell, i) => (
          <IsoBlock
            key={`a-${cell.id}`}
            at={corner(at(ROW_A, i, a.length), BLOCK)}
            {...BLOCK}
            tone={toneOf[cell.state]}
            label={cell.label}
            active={cell.state === 'focus'}
          />
        ))}
      </AnimatePresence>

      <AnimatePresence>
        {b.map((cell, i) => (
          <IsoBlock
            key={`b-${cell.id}`}
            at={corner(at(ROW_B, i, b.length), BLOCK)}
            {...BLOCK}
            tone={toneOf[cell.state]}
            label={cell.label}
            enterFrom={{ x: -FORWARD, y: -FORWARD, z: 0 }}
            exitTo={{ x: 0, y: 0, z: 1 }}
            active={cell.state === 'error'}
          />
        ))}
      </AnimatePresence>
    </svg>
  )
}
