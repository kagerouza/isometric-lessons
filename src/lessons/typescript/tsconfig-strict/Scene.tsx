import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoLink, IsoPad, shades, viewBoxFor, type ShadeName } from '../../../iso'
import type { Flag, FlagState, ResultState, Step } from './steps'

/*
 * Floor plan (world units). A control panel of flag switches, one row per flag, running along +y.
 * Each switch (thin plate) is wired to the line of code it governs (a block to its right), which
 * shows the silent type or the error code tsc reports there.
 *
 *   strict zone     pad x 0.2..7.4, y 0.3..5.8   rows at y 0.6 · 1.9 · 3.2 · 4.5
 *   beyond strict   pad x 0.2..7.4, y 7.0..9.9   rows at y 7.3 · 8.6
 *   switch          x 0.5, 3.6 × 1.0 × 0.3 (label on top)
 *   line result     x 4.6, 2.6 × 1.0 × 0.5
 */
const COLS = 7.6
const ROWS = 10.9
const SWITCH = { x: 0.5, w: 3.6, d: 1.0, h: 0.3 }
const RESULT = { x: 4.6, w: 2.6, d: 1.0, h: 0.5 }

const ROW_Y: Record<Flag, number> = {
  implicitAny: 0.6,
  nullChecks: 1.9,
  propInit: 3.2,
  catchUnknown: 4.5,
  indexed: 7.3,
  exactOpt: 8.6,
}
const NAME: Record<Flag, string> = {
  implicitAny: 'noImplicitAny',
  nullChecks: 'strictNullChecks',
  propInit: 'strictPropInit',
  catchUnknown: 'unknownInCatch',
  indexed: 'noUncheckedIdx',
  exactOpt: 'exactOptional',
}
const FLAGS: Flag[] = ['implicitAny', 'nullChecks', 'propInit', 'catchUnknown', 'indexed', 'exactOpt']

const flagTone: Record<FlagState, ShadeName> = { off: 'neutral', on: 'macro', flip: 'stack' }
const resultTone: Record<ResultState, ShadeName> = { quiet: 'neutral', focus: 'stack', error: 'webapi' }

export function Scene({ step }: { step: Step }) {
  const { flags, results } = step
  const beyond = flags.indexed !== 'off' || flags.exactOpt !== 'off'
  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 1.6)}
      className="h-auto w-full"
      role="img"
      aria-label={`strict ${step.strict ? 'on' : 'off'}. ${FLAGS.map(
        (f) => `${NAME[f]} ${flags[f] === 'off' ? 'off' : 'on'}: ${results[f].label}`,
      ).join(', ')}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />

      <IsoPad x={0.2} y={0.3} w={7.2} d={5.5} tone={step.strict ? 'macro' : 'neutral'} label="strict" active={step.strict} />
      <IsoPad x={0.2} y={7.0} w={7.2} d={2.9} tone={beyond ? 'macro' : 'neutral'} label="beyond strict" active={beyond} />

      <AnimatePresence>
        {FLAGS.filter((f) => flags[f] !== 'off').map((f) => (
          <IsoLink
            key={`wire-${f}`}
            from={{ x: SWITCH.x + SWITCH.w, y: ROW_Y[f] + 0.5, z: 0.15 }}
            to={{ x: RESULT.x, y: ROW_Y[f] + 0.5, z: 0.15 }}
            color={shades[flags[f] === 'flip' ? 'stack' : 'macro'].top}
            active={flags[f] === 'flip'}
          />
        ))}
      </AnimatePresence>

      {FLAGS.flatMap((f) => [
        <IsoBlock
          key={`switch-${f}`}
          at={{ x: SWITCH.x, y: ROW_Y[f], z: 0 }}
          w={SWITCH.w}
          d={SWITCH.d}
          h={flags[f] === 'off' ? SWITCH.h : SWITCH.h + 0.2}
          tone={flagTone[flags[f]]}
          label={NAME[f]}
          labelOn="top"
          active={flags[f] === 'flip'}
        />,
        <IsoBlock
          key={`result-${f}`}
          at={{ x: RESULT.x, y: ROW_Y[f], z: 0 }}
          w={RESULT.w}
          d={RESULT.d}
          h={RESULT.h}
          tone={resultTone[results[f].state]}
          label={results[f].label}
          active={results[f].state === 'focus' || (results[f].state === 'error' && flags[f] === 'flip')}
        />,
      ])}
    </svg>
  )
}
