import { AnimatePresence, motion } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, IsoRing, viewBoxFor, type ShadeName } from '../../../iso'
import type { Col, Frame, Step } from './steps'

/*
 * Floor plan (world units), 11 × 9. One column per situation the sample throws in. Columns step (+3.4, −1.7), so
 * they sit almost level on screen and their x ranges never overlap. Inside a column the tower rises on the back pad
 * and the waiting row lies in front of it, so towers never hide a label.
 *
 *   column c        bx = 0.3 + 3.4c, by = 0.3 + 1.7(2 − c), width 3.2
 *     call stack    y by .. by + 2.2     frames stacked upward, bottom frame first
 *     waiting       y by + 3.2 .. + 4.9  suspended async functions and queued callbacks
 *
 * A frame keeps its id when it moves between its column's stack and waiting row, so it flies between them.
 */
const COLS = 11
const ROWS = 9
const ORDER: Col[] = ['sync', 'async', 'timer']
const NAMES: Record<Col, string> = { sync: 'sync', async: 'async', timer: 'timer' }
const BX = (c: Col) => 0.3 + ORDER.indexOf(c) * 3.4
const BY = (c: Col) => 0.3 + (2 - ORDER.indexOf(c)) * 1.7
const FRAME = { w: 3.0, d: 1.4, h: 0.5 }
const LIFT = 0.56

const TONE: Record<Frame['state'], ShadeName> = {
  run: 'stack',
  stack: 'macro',
  throw: 'webapi',
  mine: 'micro',
  async: 'neutral',
  gone: 'neutral',
}

export function Scene({ step }: { step: Step }) {
  const { stacks, waiting, col } = step

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.8)}
      className="h-auto w-full"
      role="img"
      aria-label={ORDER.map(
        (c) =>
          `${NAMES[c]} stack: ${stacks[c].length ? stacks[c].map((fr) => fr.label).join(', ') : 'empty'}${
            waiting[c].length ? `; waiting: ${waiting[c].map((fr) => fr.label).join(', ')}` : ''
          }`,
      ).join('. ')}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      {ORDER.map((c) => (
        <g key={`pads-${c}`}>
          <IsoPad x={BX(c)} y={BY(c)} w={3.2} d={2.2} tone="macro" label={`${NAMES[c]} · stack`} active={c === col} />
          <IsoPad
            x={BX(c)}
            y={BY(c) + 3.2}
            w={3.2}
            d={1.7}
            tone="neutral"
            label="waiting"
            active={waiting[c].length > 0}
          />
        </g>
      ))}

      {ORDER.map((c) => {
        const i = stacks[c].findIndex((fr) => fr.state === 'throw')
        return i < 0 ? null : (
          <IsoRing key={`ring-${c}`} cx={BX(c) + 1.6} cy={BY(c) + 1.1} r={1.3} spinning={false} tone="alert" />
        )
      })}

      {/* Columns left to right (back to front by x + y); in each, the tower first, then the waiting row in front. */}
      {ORDER.map((c) => (
        <g key={`col-${c}`}>
          <AnimatePresence>
            {stacks[c].map((fr, i) => (
              <motion.g key={`${c}-${fr.id}`} animate={{ opacity: fr.state === 'gone' ? 0.35 : 1 }}>
                <IsoBlock
                  at={{ x: BX(c) + 0.1, y: BY(c) + 0.4, z: i * LIFT }}
                  w={FRAME.w}
                  d={FRAME.d}
                  h={FRAME.h}
                  tone={TONE[fr.state]}
                  label={fr.label}
                  active={fr.state === 'run' || fr.state === 'mine'}
                  enterFrom={{ x: 0, y: 0, z: 1.2 }}
                  exitTo={{ x: 0, y: 0, z: 1.2 }}
                />
              </motion.g>
            ))}
          </AnimatePresence>
          <AnimatePresence>
            {waiting[c].map((fr, i) => (
              <IsoBlock
                key={`${c}-${fr.id}`}
                at={{ x: BX(c) + 0.1, y: BY(c) + 3.35 + i * 0.75, z: 0 }}
                w={FRAME.w}
                d={0.6}
                h={0.3}
                tone="neutral"
                label={fr.label}
                labelOn="top"
                enterFrom={{ x: 0, y: -2.5, z: 1 }}
                exitTo={{ x: 0, y: -2.5, z: 1 }}
              />
            ))}
          </AnimatePresence>
        </g>
      ))}
    </svg>
  )
}
