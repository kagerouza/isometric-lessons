import { AnimatePresence } from 'motion/react'
import { IsoArrow, IsoBlock, IsoGrid, IsoPad, shades, viewBoxFor } from '../../iso'
import type { Step } from './steps'

/*
 * Floor plan (world units):
 *
 *   call stack        x 0..3,   y 0..3      (script frame + the generator frame while it runs)
 *   generator object  x 5..8,   y 0..3      (where the paused frame waits)
 *   next() returned   x 0..5.4, y 5..7.4    (latest { value, done })
 *   sent into next()  x 6..9,   y 5..7.4
 */
const COLS = 9.5
const ROWS = 8.6

const STACK = { x: 0, y: 0, w: 3, d: 3 }
const PARK = { x: 5, y: 0, w: 3, d: 3 }
const RESULT = { x: 0, y: 5, w: 5.4, d: 2.4 }
const SENT = { x: 6, y: 5, w: 3, d: 2.4 }
const FRAME_H = 0.6
const FRAME_GAP = 0.1

export function Scene({ step, stepIndex }: { step: Step; stepIndex: number }) {
  const g = step.gen
  const running = g.where === 'stack'

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.5)}
      className="h-auto w-full"
      role="img"
      aria-label={`Generator is ${running ? 'running on the stack' : g.label}.${
        step.result ? ` Last next() returned ${step.result.label}.` : ''
      }`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad {...STACK} tone="stack" label="call stack" active={running} />
      <IsoPad {...PARK} tone="micro" label="generator object" active={!running && !g.closed} />
      <IsoPad {...RESULT} tone="macro" label="next() returned" active={!!step.result} />
      <IsoPad {...SENT} tone="webapi" label="sent into next()" active={!!step.sent} />

      <IsoBlock at={{ x: STACK.x, y: STACK.y, z: 0 }} w={3} d={3} h={FRAME_H} tone="neutral" label="script" />

      {/* The one generator frame: it slides between the stack and its parking pad. */}
      <IsoBlock
        key="gen"
        at={running ? { x: STACK.x, y: STACK.y, z: FRAME_H + FRAME_GAP } : { x: PARK.x, y: PARK.y, z: 0 }}
        w={3}
        d={3}
        h={FRAME_H}
        tone={g.closed ? 'neutral' : running ? 'stack' : 'micro'}
        label={g.label}
        active={running}
      />

      <AnimatePresence>
        {step.result && (
          <IsoBlock
            key={step.result.id}
            at={{ x: RESULT.x + 0.2, y: RESULT.y + 0.4, z: 0 }}
            w={5}
            d={1.6}
            h={0.55}
            tone="macro"
            label={step.result.label}
            enterFrom={{ x: 4, y: -4, z: 2 }}
            exitTo={{ x: -2, y: 0, z: 0 }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {step.sent && (
          <IsoBlock
            key={`sent-${step.sent}`}
            at={{ x: SENT.x + 0.4, y: SENT.y + 0.4, z: 0 }}
            w={2.2}
            d={1.6}
            h={0.55}
            tone="webapi"
            label={step.sent}
            enterFrom={{ x: 0, y: 0, z: 2.5 }}
            exitTo={{ x: -6, y: -5, z: 1.5 }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {step.sent && (
          <IsoArrow
            key={`arrow-sent-${stepIndex}`}
            from={{ x: SENT.x + 1.5, y: SENT.y + 1.2, z: 0.6 }}
            to={{ x: PARK.x + 1.5, y: PARK.y + 1.5, z: FRAME_H }}
            color={shades.webapi.left}
          />
        )}
        {step.result && step.fresh && (
          <IsoArrow
            key={`arrow-out-${stepIndex}`}
            from={{ x: PARK.x + 1.5, y: PARK.y + 1.5, z: FRAME_H }}
            to={{ x: RESULT.x + 2.7, y: RESULT.y + 1.2, z: 0.6 }}
            color={shades.macro.left}
          />
        )}
      </AnimatePresence>
    </svg>
  )
}
