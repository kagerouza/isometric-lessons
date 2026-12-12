import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, viewBoxFor, type ShadeName } from '../../../iso'
import { items, type Step } from './steps'

/*
 * Floor plan (world units), 11 × 5.
 *
 *   array          slot i at x 0.3 + i × 1.3 (w 1.1), y 0.5..1.7   a bar per value, height = value × 0.32
 *   runs           a pad under each sorted run, from its first slot to its last
 *   counter        x 0.3..5.5,  y 3.0..3.9   comparisons so far
 *
 * Bars keep the id `bar-<original index>`, so a merge slides each one to its new slot.
 */
const COLS = 11
const ROWS = 5
const SLOT_X = (i: number) => 0.3 + i * 1.3
const ROW_Y = 0.5
const BAR = { w: 0.9, d: 0.9, unit: 0.32 }

export function Scene({ step }: { step: Step }) {
  const { order, runs, merged, focus, done, comparisons } = step
  const inMerged = (slot: number) => !!merged && slot >= merged[0] && slot < merged[1]

  const tone = (id: string, slot: number): ShadeName => {
    if (done) return 'micro'
    if (focus?.includes(id)) return 'stack'
    if (inMerged(slot)) return 'micro'
    return 'macro'
  }

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.6)}
      className="h-auto w-full"
      role="img"
      aria-label={`Runs: ${runs
        .map(([s, e]) => order.slice(s, e).map((id) => items[id].label).join(' '))
        .join(' | ')}. Comparisons: ${comparisons}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />

      {runs.map(([s, e]) => {
        const isMerged = !!merged && merged[0] === s && merged[1] === e
        return (
          <IsoPad
            key={`run-${s}-${e}`}
            x={SLOT_X(s) - 0.05}
            y={ROW_Y}
            w={SLOT_X(e - 1) - SLOT_X(s) + 1.2}
            d={1.2}
            tone={done || isMerged ? 'micro' : 'macro'}
            label={e - s > 1 ? `run ${s}..${e - 1}` : undefined}
            active={isMerged}
          />
        )
      })}

      <AnimatePresence>
        {order.map((id, slot) => {
          const it = items[id]
          return (
            <IsoBlock
              key={`bar-${id}`}
              at={{ x: SLOT_X(slot) + 0.1, y: ROW_Y + 0.15, z: 0 }}
              w={BAR.w}
              d={BAR.d}
              h={it.v * BAR.unit}
              tone={tone(id, slot)}
              label={it.label}
              active={focus?.includes(id)}
            />
          )
        })}
      </AnimatePresence>

      <IsoBlock key="counter" at={{ x: 0.3, y: 3.0, z: 0 }} w={5.2} d={0.9} h={0.3} tone="neutral" label={`comparisons: ${comparisons}`} />
    </svg>
  )
}
