import { AnimatePresence } from 'motion/react'
import { IsoArrow, IsoBlock, IsoGrid, IsoPad, shades, viewBoxFor, type Point3, type ShadeName } from '../../iso'
import type { Step, Zone } from './steps'

/*
 * Floor plan (world units):
 *
 *   async generator  x 0..3.2,  y 0..3     frame block at the back, unproduced chunks in front
 *   host timer       x 4..6.6,  y 0..3     the current sleep(100)
 *   clock            x 7.4..10, y 0..3
 *   next() promise   x 0..5,    y 4.5..7.1 the promise the loop is awaiting
 *   for await loop   x 6..10,   y 4.5..7.1
 */
const COLS = 10
const ROWS = 7.9

const GEN = { x: 0, y: 0, w: 3.2, d: 3 }
const TIMER = { x: 4, y: 0, w: 2.6, d: 3 }
const CLOCK = { x: 7.4, y: 0, w: 2.6, d: 3 }
const PROMISE = { x: 0, y: 4.5, w: 5, d: 2.6 }
const LOOP = { x: 6, y: 4.5, w: 4, d: 2.6 }

const ALL = ['he', 'll', 'o!']
const chunkX = (c: string) => GEN.x + 0.2 + ALL.indexOf(c) * 0.95

const anchors: Record<Zone, Point3> = {
  gen: { x: GEN.x + 1.6, y: GEN.y + 0.9, z: 0.5 },
  timer: { x: TIMER.x + 1.3, y: TIMER.y + 1.5, z: 0.5 },
  promise: { x: PROMISE.x + 2.5, y: PROMISE.y + 1.2, z: 0.5 },
  loop: { x: LOOP.x + 2, y: LOOP.y + 1.2, z: 0.5 },
}

const arrowTone: Record<Zone, ShadeName> = { gen: 'micro', timer: 'webapi', promise: 'macro', loop: 'stack' }

const genTone = { idle: 'micro', running: 'stack', paused: 'micro', closed: 'neutral' } as const

export function Scene({ step, stepIndex }: { step: Step; stepIndex: number }) {
  const focus = new Set(step.focus ?? [])
  const { gen, promise, loop } = step

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Async iteration at ${step.clock}. Generator: ${gen.label}. ${
        promise ? `Latest promise: ${promise.label}.` : 'No promise outstanding.'
      } Loop: ${loop.label}. Chunks not produced yet: ${step.left.join(', ') || 'none'}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad {...GEN} tone="micro" label="async generator" active={focus.has('gen')} />
      <IsoPad {...TIMER} tone="webapi" label="host timer" active={focus.has('timer')} />
      <IsoPad {...CLOCK} tone="neutral" label="clock" />
      <IsoPad {...PROMISE} tone="macro" label="promise from next()" active={focus.has('promise')} />
      <IsoPad {...LOOP} tone="stack" label="for await loop" active={focus.has('loop')} />

      {/* The generator frame stays put; its colour says whether it is running, paused or closed. */}
      <IsoBlock
        key="gen-frame"
        at={{ x: GEN.x + 0.2, y: GEN.y + 0.2, z: 0 }}
        w={2.8}
        d={1.3}
        h={0.5}
        tone={genTone[gen.mode]}
        label={gen.label}
        active={gen.mode === 'running'}
      />

      {/* Chunks the source still holds. Each one leaves toward the promise when yielded. */}
      <AnimatePresence>
        {step.left.map((c) => (
          <IsoBlock
            key={`chunk-${c}`}
            at={{ x: chunkX(c), y: GEN.y + 1.85, z: 0 }}
            w={0.85}
            d={0.9}
            h={0.25}
            tone="micro"
            label={c}
            labelOn="top"
            exitTo={{ x: 1.5, y: 3.2, z: 0.5 }}
          />
        ))}
      </AnimatePresence>

      <AnimatePresence>
        {step.timer && (
          <IsoBlock
            key={`timer-${step.timer.id}`}
            at={{ x: TIMER.x + 0.2, y: TIMER.y + 0.5, z: 0 }}
            w={2.2}
            d={2}
            h={0.5}
            tone="webapi"
            label={step.timer.label}
            active
            enterFrom={{ x: -3, y: 0, z: 1.5 }}
            exitTo={{ x: -3.5, y: 0, z: 1 }}
          />
        )}
      </AnimatePresence>

      <IsoBlock key="clock" at={{ x: CLOCK.x + 0.2, y: CLOCK.y + 0.5, z: 0 }} w={2.2} d={2} h={0.5} tone="neutral" label={step.clock} />

      <AnimatePresence>
        {promise && (
          <IsoBlock
            key={`promise-${promise.id}`}
            at={{ x: PROMISE.x + 0.2, y: PROMISE.y + 0.4, z: 0 }}
            w={4.6}
            d={1.6}
            h={0.5}
            tone={promise.settled ? 'macro' : 'neutral'}
            label={promise.label}
            enterFrom={{ x: 0, y: 0, z: 2 }}
            exitTo={{ x: 6, y: 0, z: 1 }}
          />
        )}
      </AnimatePresence>

      <IsoBlock
        key="loop"
        at={{ x: LOOP.x + 0.2, y: LOOP.y + 0.4, z: 0 }}
        w={3.6}
        d={1.6}
        h={0.5}
        tone={loop.running ? 'stack' : 'neutral'}
        label={loop.label}
        active={loop.running}
      />

      <AnimatePresence>
        {step.arrow && (
          <IsoArrow
            key={`arrow-${stepIndex}`}
            from={anchors[step.arrow.from]}
            to={anchors[step.arrow.to]}
            color={shades[arrowTone[step.arrow.to]].left}
            arc={1.5}
          />
        )}
      </AnimatePresence>
    </svg>
  )
}
