import { AnimatePresence } from 'motion/react'
import { IsoArrow, IsoBlock, IsoGrid, IsoPad, IsoRing, shades, viewBoxFor, type Point3, type ShadeName } from '../../../iso'
import type { CallState, Step } from './steps'

/*
 * Floor plan (world units, 1 = one tile):
 *
 *   call stack      x 0..3,    y 0..3       main + emit + the listener running now
 *   _events.job     x 4..11.4, y 0..2       the live listener array, slot i at x 4.2 + i·1.8
 *   emit's copy     x 4..11.4, y 3.2..5.2   the array emit is looping over, same slots
 *   _events.error   x 4..11.4, y 6.4..8     empty: no 'error' listener. A thrown Error sits
 *                                           at x 8.1 inside a ring centred (9.6, 7.2)
 */
const COLS = 11.4
const ROWS = 9.6

const STACK = { x: 0, y: 0, w: 3, d: 3 }
const LIVE = { x: 4, y: 0, w: 7.4, d: 2 }
const COPY = { x: 4, y: 3.2, w: 7.4, d: 2 }
const ERR = { x: 4, y: 6.4, w: 7.4, d: 1.6 }

const SLOT = { w: 1.6, d: 1.5, h: 0.5 }
const slotX = (i: number) => LIVE.x + 0.2 + i * 1.8
const FRAME_H = 0.55
const FRAME_GAP = 0.1

const toneOf: Record<CallState, ShadeName> = { wait: 'macro', run: 'stack', done: 'micro' }

function anchor(zone: 'stack' | 'live' | 'copy', step: Step, index?: number): Point3 {
  if (zone === 'stack') return { x: STACK.x + 1.5, y: STACK.y + 1.5, z: step.stack.length * (FRAME_H + FRAME_GAP) }
  const pad = zone === 'live' ? LIVE : COPY
  const x = index === undefined ? pad.x + pad.w / 2 - 1 : slotX(index) + SLOT.w / 2
  return { x, y: pad.y + 1, z: SLOT.h }
}

export function Scene({ step, stepIndex }: { step: Step; stepIndex: number }) {
  const top = step.stack.length - 1
  const copy = step.copy
  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 3)}
      className="h-auto w-full"
      role="img"
      aria-label={`EventEmitter. Call stack: ${step.stack.map((f) => f.label).join(', ')}. Listeners for job: ${
        step.live.map((l) => l.label).join(', ') || 'none'
      }. ${copy ? `emit is looping over a copy: ${copy.items.map((l, i) => `${l.label} ${copy.state[i]}`).join(', ')}.` : ''}${
        step.thrown ? ' emit threw the error: no error listener.' : ''
      }`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />

      <IsoPad {...STACK} tone="stack" label="call stack" active />
      <IsoPad {...LIVE} tone="neutral" label="_events.job" active={step.arrow?.to === 'live' || step.arrow?.from === 'live'} />
      <IsoPad {...COPY} tone="macro" label="emit's copy" active={!!copy} />
      <IsoPad {...ERR} tone="webapi" label="_events.error" active={!!step.thrown} />

      <AnimatePresence>
        {step.stack.map((f, i) => (
          <IsoBlock
            key={`stack-${f.id}`}
            at={{ x: STACK.x, y: STACK.y, z: i * (FRAME_H + FRAME_GAP) }}
            w={STACK.w}
            d={STACK.d}
            h={FRAME_H}
            tone={i === top ? 'stack' : 'neutral'}
            label={f.label}
            active={i === top && i > 0}
            enterFrom={{ x: 3, y: 2, z: 1.5 }}
            exitTo={{ x: 0, y: 0, z: 2.5 }}
          />
        ))}
      </AnimatePresence>

      {/* The live array: stored functions, idle until an emit copies them. */}
      <AnimatePresence>
        {step.live.map((l, i) => (
          <IsoBlock
            key={`live-${l.id}`}
            at={{ x: slotX(i), y: LIVE.y + 0.25, z: 0 }}
            {...SLOT}
            tone="neutral"
            label={l.label}
            enterFrom={{ x: -3, y: 0, z: 2 }}
            exitTo={{ x: 0, y: 0, z: 2.5 }}
          />
        ))}
      </AnimatePresence>

      {/* emit's private copy: each emit gets its own blocks. */}
      <AnimatePresence>
        {copy?.items.map((l, i) => (
          <IsoBlock
            key={`copy-${copy.n}-${l.id}`}
            at={{ x: slotX(i), y: COPY.y + 0.25, z: 0 }}
            {...SLOT}
            tone={toneOf[copy.state[i]]}
            label={l.label}
            active={copy.state[i] === 'run'}
            enterFrom={{ x: 0, y: -3.2, z: 0.5 }}
            exitTo={{ x: 0, y: 0, z: 2 }}
          />
        ))}
      </AnimatePresence>

      {/* No 'error' listener: the Error is thrown out of emit. */}
      {step.thrown && <IsoRing cx={9.6} cy={7.2} r={1.6} spinning tone="alert" label="thrown" />}
      <AnimatePresence>
        {step.thrown && (
          <IsoBlock
            key="error"
            at={{ x: 8.1, y: ERR.y + 0.2, z: 0 }}
            w={3}
            d={1.2}
            h={0.5}
            tone="webapi"
            label="Error: boom"
            active
            enterFrom={{ x: -6, y: -5, z: 2 }}
            exitTo={{ x: -6, y: -5, z: 2 }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {step.arrow && (
          <IsoArrow
            key={`arrow-${stepIndex}`}
            from={anchor(step.arrow.from, step, step.arrow.from === 'stack' ? undefined : step.arrow.index)}
            to={anchor(step.arrow.to, step, step.arrow.to === 'stack' ? undefined : step.arrow.index)}
            color={step.arrow.to === 'stack' ? shades.stack.top : step.arrow.to === 'copy' ? shades.macro.top : shades.neutral.edge}
          />
        )}
      </AnimatePresence>
    </svg>
  )
}
