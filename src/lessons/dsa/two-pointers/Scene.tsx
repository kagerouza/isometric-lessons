import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, viewBoxFor, type ShadeName } from '../../../iso'
import { NUMS, type Step } from './steps'

/*
 * Floor plan (world units), 10 × 7.
 *
 *   sum        x 0.3..6.1,  y 0.4..1.3   the comparison this step makes (or the target)
 *   nums       slots x 0.3 + i × 1.45 (w 1.25), y 2.2..3.5   index printed in front of each slot
 *   pointers   thin plates under the two compared slots, y 4.4..5.0 (left name) and y 5.1..5.7 (right name)
 *   checks     x 0.3..6.1,  y 6.0..6.8   the checks counter
 *
 * Pointer plates keep their ids (`ptr-left`, `ptr-right`), so lo and hi slide toward each other.
 */
const COLS = 10
const ROWS = 7
const PAD_X = (i: number) => 0.3 + i * 1.45
const ROW_Y = 2.2
const BLOCK = { w: 1.05, d: 0.9, h: 0.7 }

export function Scene({ step }: { step: Step }) {
  const { left, right, names, dropped, ruling, found, sum, checks } = step

  const tone = (i: number): ShadeName => {
    if (found && (i === left || i === right)) return 'micro'
    if (i === ruling) return 'webapi'
    if (dropped.includes(i)) return 'neutral'
    if (i === left || i === right) return 'stack'
    return 'macro'
  }

  const pointers = [
    { id: 'left', at: left, name: names[0], y: 4.4 },
    { id: 'right', at: right, name: names[1], y: 5.1 },
  ].filter((p): p is { id: string; at: number; name: string; y: number } => p.at !== undefined)

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.5)}
      className="h-auto w-full"
      role="img"
      aria-label={`nums ${NUMS.join(', ')}.${left !== undefined ? ` ${names[0]} at ${left}, ${names[1]} at ${right}.` : ''}${
        sum ? ` ${sum}.` : ''
      } checks: ${checks}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={0.3} y={0.4} w={5.8} d={0.9} tone="neutral" active={!!sum} />

      {NUMS.map((_, i) => (
        <IsoPad key={`pad-${i}`} x={PAD_X(i)} y={ROW_Y} w={1.25} d={1.3} tone="macro" label={String(i)} active={i === left || i === right} />
      ))}

      <AnimatePresence>
        {sum && <IsoBlock key={`sum-${sum}`} at={{ x: 0.3, y: 0.4, z: 0 }} w={5.8} d={0.9} h={0.45} tone={found ? 'micro' : 'stack'} label={sum} />}
      </AnimatePresence>

      {NUMS.map((v, i) => (
        <IsoBlock
          key={`num-${i}`}
          at={{ x: PAD_X(i) + 0.1, y: ROW_Y + 0.2, z: 0 }}
          w={BLOCK.w}
          d={BLOCK.d}
          h={dropped.includes(i) ? 0.25 : BLOCK.h}
          tone={tone(i)}
          label={String(v)}
          active={i === left || i === right}
        />
      ))}

      <AnimatePresence>
        {pointers.map((p) => (
          <IsoBlock
            key={`ptr-${p.id}`}
            at={{ x: PAD_X(p.at) + 0.1, y: p.y, z: 0 }}
            w={1.05}
            d={0.55}
            h={0.12}
            tone="stack"
            label={p.name}
            labelOn="top"
          />
        ))}
      </AnimatePresence>

      <IsoBlock key="checks" at={{ x: 0.3, y: 6.0, z: 0 }} w={5.8} d={0.8} h={0.3} tone="neutral" label={`checks: ${checks}`} />
    </svg>
  )
}
