import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, IsoRing, depth, viewBoxFor, type ShadeName } from '../../../iso'
import type { Job, JobState, Step } from './steps'

/*
 * Floor plan (world units, 1 = one tile):
 *
 *   main thread  x 0..3,  y 0..3          work queue   x 4..10.8, y 0..1.6
 *   timers       x 0..3,  y 4..5.6        thread 1–4   x 4..10.8, y 2.4 + 1.8k, depth 1.2
 *   event loop   ring at (1.5, 8.4)       completed    x 4..10.8, y 9.9..11.5
 *
 * Jobs flow back to front: queue (top) → a lane → the completed row → their callback runs on main.
 * A job keeps its id the whole way, so it glides between zones.
 */
const COLS = 10.8
const ROWS = 12.4

const MAIN = { x: 0, y: 0, w: 3, d: 3 }
const TIMERS = { x: 0, y: 4, w: 3, d: 1.6 }
const QUEUE = { x: 4, y: 0, w: 6.8, d: 1.6 }
const DONE = { x: 4, y: 9.9, w: 6.8, d: 1.6 }
const laneY = (k: number) => 2.4 + k * 1.8
const LANE = { x: 4, w: 6.8, d: 1.2 }

const SMALL = { w: 1.3, d: 1.1, h: 0.5 }
const WIDE = { w: 3.4, d: 1.0, h: 0.6 }

const toneOf: Record<JobState, ShadeName> = { wait: 'macro', run: 'webapi', done: 'micro' }

function place(j: Job) {
  switch (j.where) {
    case 'queue':
      return { at: { x: QUEUE.x + 0.25 + j.slot * 1.5, y: QUEUE.y + 0.25, z: 0 }, size: SMALL, label: `#${j.n}` }
    case 'lane':
      return {
        at: { x: LANE.x + 0.3, y: laneY(j.slot) + 0.1, z: 0 },
        size: WIDE,
        label: j.state === 'done' ? `#${j.n} done` : `pbkdf2 #${j.n}`,
      }
    case 'done':
      return { at: { x: DONE.x + 0.25 + j.slot * 1.5, y: DONE.y + 0.25, z: 0 }, size: SMALL, label: `#${j.n}` }
  }
}

export function Scene({ step }: { step: Step }) {
  const focus = new Set(step.focus ?? [])
  const jobs = step.jobs.map((j) => ({ j, ...place(j) })).sort((a, b) => depth(a.at) - depth(b.at))
  const busy = new Set(step.jobs.filter((j) => j.where === 'lane').map((j) => j.slot))

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2)}
      className="h-auto w-full"
      role="img"
      aria-label={`libuv threadpool. Main thread: ${step.main ?? 'idle'}. ${[0, 1, 2, 3]
        .map((k) => {
          const j = step.jobs.find((x) => x.where === 'lane' && x.slot === k)
          return `thread ${k + 1}: ${j ? `#${j.n} ${j.state === 'run' ? 'hashing' : 'done'}` : 'idle'}`
        })
        .join(', ')}. Queue: ${step.jobs.filter((j) => j.where === 'queue').map((j) => `#${j.n}`).join(', ') || 'empty'}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />

      {/* Pads, back to front */}
      <IsoPad {...MAIN} tone="stack" label="main thread" active={focus.has('main')} />
      <IsoPad {...QUEUE} tone="macro" label="work queue" active={focus.has('queue')} />
      {[0, 1, 2, 3].map((k) => (
        <IsoPad
          key={`lane-pad-${k}`}
          x={LANE.x}
          y={laneY(k)}
          w={LANE.w}
          d={LANE.d}
          tone={busy.has(k) ? 'webapi' : 'neutral'}
          label={`thread ${k + 1}`}
          active={focus.has('pool') && busy.has(k)}
        />
      ))}
      <IsoPad {...TIMERS} tone="macro" label="timers" active={focus.has('timers')} />
      <IsoRing cx={1.5} cy={8.4} r={1.1} spinning={step.loop} label="event loop" />
      <IsoPad {...DONE} tone="micro" label="completed" active={focus.has('done')} />

      <AnimatePresence>
        {step.main && (
          <IsoBlock
            key="main-block"
            at={{ x: MAIN.x + 0.25, y: MAIN.y + 0.25, z: 0 }}
            w={2.5}
            d={2.5}
            h={0.8}
            tone="stack"
            label={step.main}
            active
            enterFrom={{ x: 0, y: 0, z: 2 }}
            exitTo={{ x: 0, y: 0, z: 2 }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {step.timer && (
          <IsoBlock
            key="timers-100"
            at={{ x: TIMERS.x + 0.3, y: TIMERS.y + 0.25, z: 0 }}
            w={2.4}
            d={1.1}
            h={0.5}
            tone="macro"
            label="100 ms"
            enterFrom={{ x: 0, y: -3, z: 1.5 }}
            exitTo={{ x: 0, y: -3.5, z: 1 }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {jobs.map(({ j, at, size, label }) => (
          <IsoBlock
            key={`job-${j.n}`}
            at={at}
            {...size}
            tone={toneOf[j.state]}
            label={label}
            active={j.state === 'run'}
            enterFrom={{ x: -3, y: 0, z: 1.5 }}
            exitTo={{ x: -4, y: -9, z: 1.5 }}
          />
        ))}
      </AnimatePresence>
    </svg>
  )
}
