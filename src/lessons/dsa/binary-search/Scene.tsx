import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, viewBoxFor, type ShadeName } from '../../../iso'
import { NUMS, type Step } from './steps'

/*
 * Floor plan (world units), 11 × 7.
 *
 *   note       x 0.3..6.3,  y 0.2..1.0   the comparison this step makes
 *   nums       slots x 0.3 + i × 1.05 (w 0.9), y 1.6..2.8   index printed in front of each slot
 *   pointers   thin plates under the slots: lo y 3.7..4.2, hi y 4.35..4.85, mid y 5.0..5.5
 *   steps      x 0.3..5.3,  y 5.95..6.7  the steps counter
 *
 * Slots outside lo..hi sink to a low slate block: they can no longer hold the target.
 */
const COLS = 11
const ROWS = 7
const PAD_X = (i: number) => 0.3 + i * 1.05
const ROW_Y = 1.6
const BLOCK = { w: 0.75, d: 0.8, h: 0.7 }

export function Scene({ step }: { step: Step }) {
  const { lo, hi, mid, found, note, steps } = step
  const out = (i: number) => i < lo || i > hi

  const tone = (i: number): ShadeName => {
    if (i === found) return 'micro'
    if (i === mid) return 'stack'
    if (out(i)) return 'neutral'
    return 'macro'
  }

  const pointers = [
    { id: 'lo', at: lo, y: 3.7 },
    { id: 'hi', at: hi, y: 4.35 },
    ...(mid !== undefined ? [{ id: 'mid', at: mid, y: 5.0 }] : []),
  ]

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.5)}
      className="h-auto w-full"
      role="img"
      aria-label={`lo ${lo}, hi ${hi}${mid !== undefined ? `, mid ${mid}` : ''}. ${note}. steps: ${steps}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />

      {NUMS.map((_, i) => (
        <IsoPad key={`pad-${i}`} x={PAD_X(i)} y={ROW_Y} w={0.9} d={1.2} tone="macro" label={String(i)} active={!out(i)} />
      ))}

      <AnimatePresence>
        <IsoBlock key={`note-${note}`} at={{ x: 0.3, y: 0.2, z: 0 }} w={6} d={0.8} h={0.4} tone={found !== undefined ? 'micro' : 'stack'} label={note} />
      </AnimatePresence>

      {NUMS.map((v, i) => (
        <IsoBlock
          key={`num-${i}`}
          at={{ x: PAD_X(i) + 0.075, y: ROW_Y + 0.2, z: 0 }}
          w={BLOCK.w}
          d={BLOCK.d}
          h={out(i) ? 0.25 : BLOCK.h}
          tone={tone(i)}
          label={String(v)}
          active={i === mid}
        />
      ))}

      <AnimatePresence>
        {pointers.map((p) => (
          <IsoBlock
            key={`ptr-${p.id}`}
            at={{ x: PAD_X(p.at) + 0.075, y: p.y, z: 0 }}
            w={0.75}
            d={0.5}
            h={0.1}
            tone={p.id === 'mid' ? 'stack' : lo > hi ? 'webapi' : 'macro'}
            label={p.id}
            labelOn="top"
          />
        ))}
      </AnimatePresence>

      <IsoBlock key="steps" at={{ x: 0.3, y: 5.95, z: 0 }} w={5} d={0.75} h={0.3} tone="neutral" label={`steps: ${steps}`} />
    </svg>
  )
}
