import { AnimatePresence, motion } from 'motion/react'
import { IsoArrow, IsoBlock, IsoGrid, IsoPad, shades, viewBoxFor, type ShadeName } from '../../../iso'
import { TEMPS, type Step } from './steps'

/*
 * Floor plan (world units), 11 × 9.
 *
 *   stack     x 0.3..9.0,  y 0.3..1.5   waiting indexes, bottom on the left (blocks show their temperature)
 *   temps     slots x 0.3 + i × 1.45 (w 1.25), y 2.3..3.6   index on the floor; block height follows the value
 *   res       thin plates under each temp, y 4.4..5.0   "?" while waiting, then the answer
 *   sums      slots x 0.3 + k × 1.45, y 5.7..7.0   prefix sums (k = 0..6), from the prefix steps on
 *   counter   x 0.3..7.3,  y 7.9..8.7
 *
 * A stack entry keeps the id `st-<i>`, so a pushed day drops onto the back row and a pop lifts it away.
 * The two prefix sums a query reads get arrows on their right faces.
 */
const COLS = 11
const ROWS = 9
const PAD_X = (i: number) => 0.3 + i * 1.45
const TEMP_Y = 2.3
const SUMS_Y = 5.7
const BLOCK = { w: 1.05, d: 0.9 }
const heightOf = (v: number) => 0.25 + v * 0.17

export function Scene({ step }: { step: Step }) {
  const { i, stack, res, popped, counter, sums, range, pick } = step
  const inRange = (k: number) => !!range && k >= range[0] && k <= range[1]

  const tone = (k: number): ShadeName => {
    if (k === i) return 'stack'
    if (popped?.includes(k)) return 'micro'
    if (inRange(k)) return 'stack'
    if (stack.includes(k)) return 'macro'
    if (i !== undefined && k > i) return 'neutral'
    return 'macro'
  }
  const costly = counter.startsWith('slow')

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2)}
      className="h-auto w-full"
      role="img"
      aria-label={`temps ${TEMPS.join(' ')}. Stack: ${stack.map((k) => TEMPS[k]).join(' ') || 'empty'}. res: ${res
        .map((r) => r ?? '?')
        .join(' ')}.${sums ? ` sums: ${sums.join(' ')}.` : ''} ${counter}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={0.3} y={0.3} w={8.7} d={1.2} tone="macro" label="stack · temps falling" active={stack.length > 0} />

      {TEMPS.map((_, k) => (
        <IsoPad
          key={`pad-${k}`}
          x={PAD_X(k)}
          y={TEMP_Y}
          w={1.25}
          d={1.3}
          tone="macro"
          label={String(k)}
          active={k === i || inRange(k)}
        />
      ))}

      <AnimatePresence>
        {stack.map((k, j) => (
          <IsoBlock
            key={`st-${k}`}
            at={{ x: 0.5 + j * 1.3, y: 0.45, z: 0 }}
            w={BLOCK.w}
            d={BLOCK.d}
            h={0.5}
            tone={k === i ? 'stack' : 'macro'}
            label={String(TEMPS[k])}
            enterFrom={{ x: 0, y: 2, z: 1.5 }}
            exitTo={{ x: 0, y: 0, z: 1.8 }}
          />
        ))}
      </AnimatePresence>

      {TEMPS.map((v, k) => (
        <IsoBlock
          key={`t-${k}`}
          at={{ x: PAD_X(k) + 0.1, y: TEMP_Y + 0.2, z: 0 }}
          w={BLOCK.w}
          d={BLOCK.d}
          h={heightOf(v)}
          tone={tone(k)}
          label={String(v)}
          active={k === i || !!popped?.includes(k)}
        />
      ))}

      {res.map((r, k) => (
        <IsoBlock
          key={`res-${k}-${r ?? 'wait'}`}
          at={{ x: PAD_X(k) + 0.1, y: 4.4, z: 0 }}
          w={BLOCK.w}
          d={0.6}
          h={0.12}
          tone={r === undefined ? 'neutral' : popped?.includes(k) ? 'micro' : 'macro'}
          label={r === undefined ? '?' : String(r)}
          labelOn="top"
        />
      ))}

      <AnimatePresence>
        {sums && (
          <motion.g key="sums" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            {sums.map((_, k) => (
              <IsoPad
                key={`spad-${k}`}
                x={PAD_X(k)}
                y={SUMS_Y}
                w={1.25}
                d={1.3}
                tone="micro"
                label={String(k)}
                active={!!pick?.includes(k)}
              />
            ))}
            {sums.map((s, k) => (
              <IsoBlock
                key={`sum-${k}`}
                at={{ x: PAD_X(k) + 0.1, y: SUMS_Y + 0.2, z: 0 }}
                w={BLOCK.w}
                d={BLOCK.d}
                h={0.5}
                tone={pick?.includes(k) ? 'stack' : 'micro'}
                label={String(s)}
                active={!!pick?.includes(k)}
              />
            ))}
          </motion.g>
        )}
      </AnimatePresence>

      <IsoBlock
        key="counter"
        at={{ x: 0.3, y: 7.9, z: 0 }}
        w={7}
        d={0.8}
        h={0.3}
        tone={costly ? 'webapi' : 'neutral'}
        label={counter}
      />

      <AnimatePresence>
        {pick?.map((k, j) => (
          <IsoArrow
            key={`pick-${k}`}
            from={{ x: PAD_X(k) + BLOCK.w + 1.2, y: SUMS_Y + 0.65, z: 0.25 + 0.9 }}
            to={{ x: PAD_X(k) + BLOCK.w + 0.15, y: SUMS_Y + 0.65, z: 0.25 }}
            color={j === 0 ? shades.stack.left : shades.neutral.ink}
            arc={0.6}
          />
        ))}
      </AnimatePresence>
    </svg>
  )
}
