import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, viewBoxFor, type ShadeName } from '../../../iso'
import { labels, type SetId, type Step } from './steps'

/*
 * Floor plan (world units), 11 × 4.
 *
 *   array          one row of slots, y 0.4..1.6; slot width depends on the array on the floor:
 *                    nums 5 × 1.9, people 4 × 2.2, runs 8 × 1.25
 *   sorted         a pad under the slots already in order (the run found, or the insertion prefix)
 *   plate          x 0.3..7.3,  y 2.5..3.3   how sort compares / the comparator call count
 *
 * Items keep their id within an array, so a reorder slides them; switching arrays drops the old ones out
 * and the new ones in.
 */
const COLS = 11
const ROWS = 4
const LAYOUT: Record<SetId, { gap: number; w: number }> = {
  nums: { gap: 1.9, w: 1.6 },
  people: { gap: 2.2, w: 1.9 },
  runs: { gap: 1.25, w: 1.05 },
}
const ROW_Y = 0.4
const slotX = (set: SetId, k: number) => 0.3 + k * LAYOUT[set].gap

export function Scene({ step }: { step: Step }) {
  const { set, order, asStrings, sorted, sortedLabel, focus, done, plate } = step
  const { w } = LAYOUT[set]

  const tone = (id: string): ShadeName => {
    if (id === focus) return 'stack'
    if (asStrings) return 'webapi'
    if (done) return 'micro'
    return 'macro'
  }
  const text = (id: string) => (asStrings ? `"${labels[id]}"` : labels[id])

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 1.6)}
      className="h-auto w-full"
      role="img"
      aria-label={`Array: ${order.map(text).join(', ')}. ${plate}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      {sorted !== undefined && (
        <IsoPad
          key={`sorted-${set}-${sorted}`}
          x={slotX(set, 0) - 0.1}
          y={ROW_Y}
          w={slotX(set, sorted - 1) - slotX(set, 0) + w + 0.2}
          d={1.2}
          tone="micro"
          label={sortedLabel}
          active
        />
      )}

      <AnimatePresence>
        {order.map((id, k) => (
          <IsoBlock
            key={`${set}-${id}`}
            at={{ x: slotX(set, k), y: ROW_Y + 0.15, z: 0 }}
            w={w}
            d={0.9}
            h={0.6}
            tone={tone(id)}
            label={text(id)}
            active={id === focus}
          />
        ))}
      </AnimatePresence>

      <IsoBlock key="plate" at={{ x: 0.3, y: 2.5, z: 0 }} w={7} d={0.8} h={0.3} tone={asStrings ? 'webapi' : 'neutral'} label={plate} />
    </svg>
  )
}
