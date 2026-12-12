import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, viewBoxFor, type ShadeName } from '../../../iso'
import type { Step } from './steps'

/*
 * Floor plan (world units), 10 × 5.
 *
 *   array          slot k at x 0.3 + k × 1.3 (w 1.1), y 0.4..1.6   a bar per value, height = value × 0.32
 *   range          a pad under the slots partition() is working on
 *   i row          y 1.85..2.4   a thin plate under the slot where the next small item goes
 *   j row          y 2.55..3.1   a thin plate under the slot being compared with the pivot
 *   counter        x 0.3..5.5,  y 3.5..4.3   comparisons so far
 *
 * Bars keep the id `<set>-<value>`, so a swap slides two bars past each other; the sorted-input run uses new ids
 * and drops in fresh.
 */
const COLS = 10
const ROWS = 5
const SLOT_X = (k: number) => 0.3 + k * 1.3
const ROW_Y = 0.4
const BAR = { w: 0.9, d: 0.9, unit: 0.32 }

export function Scene({ step }: { step: Step }) {
  const { set, order, range, pivot, swapped, final, i, j, comparisons } = step
  const inRange = (k: number) => !range || (k >= range[0] && k <= range[1])

  const tone = (v: number, k: number): ShadeName => {
    if (v === pivot && !final.includes(v)) return 'stack'
    if (swapped?.includes(v)) return 'webapi'
    if (final.includes(v)) return 'micro'
    return inRange(k) ? 'macro' : 'neutral'
  }

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.6)}
      className="h-auto w-full"
      role="img"
      aria-label={`Array: ${order.join(', ')}.${pivot !== undefined ? ` Pivot ${pivot}.` : ''} Comparisons: ${comparisons}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      {range && (
        <IsoPad
          x={SLOT_X(range[0]) - 0.05}
          y={ROW_Y}
          w={SLOT_X(range[1]) - SLOT_X(range[0]) + 1.2}
          d={1.2}
          tone="macro"
          active
        />
      )}

      <AnimatePresence>
        {order.map((v, k) => (
          <IsoBlock
            key={`${set}-${v}`}
            at={{ x: SLOT_X(k) + 0.1, y: ROW_Y + 0.15, z: 0 }}
            w={BAR.w}
            d={BAR.d}
            h={v * BAR.unit}
            tone={tone(v, k)}
            label={String(v)}
            active={v === pivot || swapped?.includes(v)}
            exitTo={{ x: 0, y: 0, z: 2 }}
          />
        ))}
      </AnimatePresence>

      <AnimatePresence>
        {i !== undefined && (
          <IsoBlock key="ptr-i" at={{ x: SLOT_X(i) + 0.1, y: 1.85, z: 0 }} w={0.9} d={0.55} h={0.15} tone="stack" label={`i ${i}`} labelOn="top" />
        )}
        {j !== undefined && (
          <IsoBlock key="ptr-j" at={{ x: SLOT_X(j) + 0.1, y: 2.55, z: 0 }} w={0.9} d={0.55} h={0.15} tone="neutral" label={`j ${j}`} labelOn="top" />
        )}
      </AnimatePresence>

      <IsoBlock key="counter" at={{ x: 0.3, y: 3.5, z: 0 }} w={5.2} d={0.8} h={0.3} tone="neutral" label={`comparisons: ${comparisons}`} />
    </svg>
  )
}
