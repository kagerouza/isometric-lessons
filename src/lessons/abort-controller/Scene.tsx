import { AnimatePresence } from 'motion/react'
import { IsoArrow, IsoBlock, IsoGrid, IsoPad, shades, viewBoxFor, type Point3, type ShadeName } from '../../iso'
import type { Step, Zone } from './steps'

/*
 * Floor plan (world units):
 *
 *   controller  x 0..3,     y 0..3      signal  x 4..7.4, y 0..3      host timers  x 8.4..11, y 0..3
 *   fakeFetch   x 0..3,     y 4.5..7.1  work()  x 4..7.4, y 4.5..7.1  clock        x 8.4..11, y 4.5..7.1
 *
 * The signal pad holds its state block (back) and its 'abort' listeners (front).
 * Timers sit in fixed rows on their pad: fetch, tick, abort.
 */
const COLS = 11
const ROWS = 7.9

const CTRL = { x: 0, y: 0, w: 3, d: 3 }
const SIGNAL = { x: 4, y: 0, w: 3.4, d: 3 }
const TIMERS = { x: 8.4, y: 0, w: 2.6, d: 3 }
const FETCH = { x: 0, y: 4.5, w: 3, d: 2.6 }
const WORK = { x: 4, y: 4.5, w: 3.4, d: 2.6 }
const CLOCK = { x: 8.4, y: 4.5, w: 2.6, d: 2.6 }

const anchors: Record<Zone, Point3> = {
  ctrl: { x: CTRL.x + 1.5, y: CTRL.y + 1.5, z: 0.5 },
  signal: { x: SIGNAL.x + 1.7, y: SIGNAL.y + 0.85, z: 0.5 },
  timers: { x: TIMERS.x + 1.3, y: TIMERS.y + 1.5, z: 0.3 },
  fetch: { x: FETCH.x + 1.5, y: FETCH.y + 1.2, z: 0.5 },
  work: { x: WORK.x + 1.7, y: WORK.y + 1.2, z: 0.5 },
}

function arrowTone(from: Zone, to: Zone): ShadeName {
  if (from === 'ctrl') return 'stack'
  if (from === 'signal') return 'webapi'
  if (to === 'signal') return 'micro'
  return 'macro'
}

const taskTone = { pending: 'neutral', waiting: 'neutral', running: 'stack', rejected: 'webapi' } as const

export function Scene({ step, stepIndex }: { step: Step; stepIndex: number }) {
  const focus = new Set(step.focus ?? [])

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Cancellation at ${step.clock}. Signal aborted: ${step.aborted}. Listeners: ${
        step.listeners.map((l) => l.label).join(', ') || 'none'
      }. Timers: ${step.timers.map((t) => t.label).join(', ') || 'none'}. fakeFetch: ${step.fetch?.label ?? 'not called'}. work: ${
        step.work?.label ?? 'not called'
      }.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad {...CTRL} tone="stack" label="AbortController" active={focus.has('ctrl')} />
      <IsoPad {...SIGNAL} tone={step.aborted ? 'webapi' : 'micro'} label="signal" active={focus.has('signal')} />
      <IsoPad {...TIMERS} tone="macro" label="host timers" active={focus.has('timers')} />
      <IsoPad {...FETCH} tone="neutral" label="fakeFetch" active={focus.has('fetch')} />
      <IsoPad {...WORK} tone="neutral" label="work()" active={focus.has('work')} />
      <IsoPad {...CLOCK} tone="neutral" label="clock" />

      <IsoBlock
        key="ctrl"
        at={{ x: CTRL.x + 0.2, y: CTRL.y + 0.5, z: 0 }}
        w={2.6}
        d={2}
        h={0.5}
        tone={step.aborting ? 'stack' : 'neutral'}
        label={step.aborting ? 'abort()' : 'controller'}
        active={step.aborting}
      />

      <IsoBlock
        key="signal-state"
        at={{ x: SIGNAL.x + 0.2, y: SIGNAL.y + 0.25, z: 0 }}
        w={3}
        d={1.2}
        h={0.5}
        tone={step.aborted ? 'webapi' : 'neutral'}
        label={`aborted: ${step.aborted}`}
      />
      <AnimatePresence>
        {step.listeners.map((l, i) => (
          <IsoBlock
            key={`listener-${l.id}`}
            at={{ x: SIGNAL.x + 0.2, y: SIGNAL.y + 1.75 + i * 1.1, z: 0 }}
            w={3}
            d={1}
            h={0.25}
            tone="micro"
            label={l.label}
            labelOn="top"
            enterFrom={{ x: -4, y: 4, z: 1 }}
            exitTo={{ x: -4, y: 3.5, z: 1 }}
          />
        ))}
      </AnimatePresence>

      <AnimatePresence>
        {step.timers.map((t) => (
          <IsoBlock
            key={`timer-${t.id}`}
            at={{ x: TIMERS.x + 0.2, y: TIMERS.y + 0.2 + t.slot * 0.95, z: 0 }}
            w={2.2}
            d={0.8}
            h={0.25}
            tone="macro"
            label={t.label}
            labelOn="top"
            enterFrom={{ x: 0, y: 0, z: 1.5 }}
            exitTo={{ x: 0, y: 0, z: 1.5 }}
          />
        ))}
      </AnimatePresence>

      <AnimatePresence>
        {step.fetch && (
          <IsoBlock
            key="fetch"
            at={{ x: FETCH.x + 0.2, y: FETCH.y + 0.4, z: 0 }}
            w={2.6}
            d={1.6}
            h={0.5}
            tone={taskTone[step.fetch.state]}
            label={step.fetch.label}
            enterFrom={{ x: 0, y: 0, z: 2 }}
          />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {step.work && (
          <IsoBlock
            key="work"
            at={{ x: WORK.x + 0.2, y: WORK.y + 0.4, z: 0 }}
            w={3}
            d={1.6}
            h={0.5}
            tone={taskTone[step.work.state]}
            label={step.work.label}
            active={step.work.state === 'running'}
            enterFrom={{ x: 0, y: 0, z: 2 }}
          />
        )}
      </AnimatePresence>

      <IsoBlock key="clock" at={{ x: CLOCK.x + 0.2, y: CLOCK.y + 0.4, z: 0 }} w={2.2} d={1.6} h={0.5} tone="neutral" label={step.clock} />

      <AnimatePresence>
        {step.arrow && (
          <IsoArrow
            key={`arrow-${stepIndex}`}
            from={anchors[step.arrow.from]}
            to={anchors[step.arrow.to]}
            color={shades[arrowTone(step.arrow.from, step.arrow.to)].left}
            arc={1.5}
          />
        )}
      </AnimatePresence>
    </svg>
  )
}
