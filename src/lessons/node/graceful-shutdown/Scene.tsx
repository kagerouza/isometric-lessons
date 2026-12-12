import { AnimatePresence, motion } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, shades, toIso, viewBoxFor, type Point3, type ShadeName } from '../../../iso'
import type { Conn, Item, Phase, PhaseState, Step } from './steps'

/*
 * Floor plan (world units, 1 = one tile):
 *
 *   back row   client x 0..2.6 · server x 3.2..5.8 · in flight x 6.4..9 · db x 9.6..12   (y 0..2.8)
 *   middle     main thread x 0..3.4 · timers x 4.2..12                                    (y 4..6.4)
 *   front      shutdown plan: stop · drain · close db · exit                              (y 7.6..9.6)
 *
 * A refused request sits on the client pad inside a coral ring (an error, not a new colour).
 */
const COLS = 12
const ROWS = 9.8

const CLIENT = { x: 0, y: 0, w: 2.6, d: 2.8 }
const SERVER = { x: 3.2, y: 0, w: 2.6, d: 2.8 }
const INFLIGHT = { x: 6.4, y: 0, w: 2.6, d: 2.8 }
const DB = { x: 9.6, y: 0, w: 2.4, d: 2.8 }
const MAIN = { x: 0, y: 4, w: 3.4, d: 2.4 }
const TIMERS = { x: 4.2, y: 4, w: 7.8, d: 2.4 }
const PLAN = { x: 0, y: 7.6, w: COLS, d: 2 }

const BOX = { w: 2.2, d: 2, h: 0.5 }
const FRAME = { w: 3, d: 2, h: 0.5 }
const FRAME_STEP = 0.6
const TIMER = { w: 3.3, d: 1.6, h: 0.5 }
const PLATE = { w: 2.7, d: 1.5, h: 0.3 }

const boxIn = (pad: { x: number; y: number }): Point3 => ({ x: pad.x + 0.2, y: pad.y + 0.4, z: 0 })

const PHASES: Phase[] = ['stop', 'drain', 'db', 'exit']
const PHASE_LABEL: Record<Phase, string> = { stop: 'stop', drain: 'drain', db: 'close db', exit: 'exit' }
const phaseTone: Record<PhaseState, ShadeName> = { todo: 'neutral', now: 'stack', done: 'micro' }
const connTone: Record<Conn['state'], ShadeName> = { running: 'stack', waiting: 'macro', sent: 'micro' }

/** Half of a coral ring on the plane z; back half before the block, front half after it. */
function ErrorRing({ cx, cy, z = 0, r, half }: { cx: number; cy: number; z?: number; r: number; half: 'back' | 'front' }) {
  const c = toIso({ x: cx, y: cy, z })
  const rx = r * Math.SQRT2 * 32
  const ry = rx / 2
  const d =
    half === 'back'
      ? `M ${c.sx - rx} ${c.sy} A ${rx} ${ry} 0 0 1 ${c.sx + rx} ${c.sy}`
      : `M ${c.sx + rx} ${c.sy} A ${rx} ${ry} 0 0 1 ${c.sx - rx} ${c.sy}`
  return (
    <motion.path
      d={d}
      fill="none"
      stroke={shades.webapi.left}
      strokeWidth={2.5}
      strokeLinecap="round"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ delay: 0.2, duration: 0.2 }}
      pointerEvents="none"
    />
  )
}

function Refused({ item, at }: { item: Item; at: Point3 }) {
  const cx = at.x + BOX.w / 2
  const cy = at.y + BOX.d / 2
  const r = Math.hypot(BOX.w, BOX.d) / 2 + 0.15
  return (
    <g>
      <ErrorRing cx={cx} cy={cy} r={r} half="back" />
      <IsoBlock at={at} {...BOX} tone="neutral" label={item.label} enterFrom={{ x: 3.2, y: 0, z: 1 }} exitTo={{ x: 0, y: 0, z: 1.5 }} />
      <ErrorRing cx={cx} cy={cy} r={r} half="front" />
    </g>
  )
}

export function Scene({ step }: { step: Step }) {
  const focus = new Set(step.focus ?? [])
  const top = step.main.length - 1

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Server ${step.listener === 'none' ? 'not started' : step.listener}. In flight: ${
        step.inflight.map((c) => `${c.label} ${c.state}`).join(', ') || 'none'
      }. Database ${step.db}. Main thread: ${step.main.map((f) => f.label).join(', ') || 'idle'}. Timers: ${
        step.timers.map((t) => t.label).join(', ') || 'none'
      }. Shutdown plan: ${PHASES.map((p) => `${PHASE_LABEL[p]} ${step.plan[p]}`).join(', ')}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />

      <IsoPad {...CLIENT} tone="neutral" label="client" active={focus.has('client')} />
      <IsoPad {...SERVER} tone="macro" label="server" active={focus.has('server')} />
      <IsoPad {...INFLIGHT} tone="neutral" label="in flight" active={focus.has('inflight')} />
      <IsoPad {...DB} tone="neutral" label="db" active={focus.has('db')} />
      <IsoPad {...MAIN} tone="stack" label="main thread" active={focus.has('main')} />
      <IsoPad {...TIMERS} tone="macro" label="timers" active={focus.has('timers')} />
      <IsoPad {...PLAN} tone="neutral" label="shutdown plan" active={focus.has('plan')} />

      {/* Back row, left to right. */}
      <AnimatePresence>
        {step.client.map((c) => (
          <Refused key={`client-${c.id}`} item={c} at={boxIn(CLIENT)} />
        ))}
      </AnimatePresence>

      <AnimatePresence>
        {step.listener !== 'none' && (
          <IsoBlock
            key="server-listener"
            at={boxIn(SERVER)}
            {...BOX}
            tone={step.listener === 'listening' ? 'macro' : 'neutral'}
            label={step.listener}
            active={focus.has('server')}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {step.inflight.map((c) => (
          <IsoBlock
            key={`inflight-${c.id}`}
            at={boxIn(INFLIGHT)}
            {...BOX}
            tone={connTone[c.state]}
            label={c.label}
            active={c.state === 'running'}
            enterFrom={{ x: -6.4, y: 0, z: 1.5 }}
            exitTo={{ x: -6.4, y: 0, z: 1 }}
          />
        ))}
      </AnimatePresence>

      <IsoBlock
        at={boxIn(DB)}
        {...BOX}
        w={2}
        tone={step.db === 'open' ? 'neutral' : 'micro'}
        label={step.db === 'open' ? 'db open' : 'closed'}
        active={focus.has('db')}
      />

      {/* Main thread frames: a signal (coral, from the OS) under the code it triggers. */}
      <AnimatePresence>
        {step.main.map((f, i) => (
          <IsoBlock
            key={`main-${f.id}`}
            at={{ x: MAIN.x + 0.2, y: MAIN.y + 0.2, z: i * FRAME_STEP }}
            {...FRAME}
            tone={f.os ? 'webapi' : f.id === 'script' ? 'neutral' : 'stack'}
            label={f.label}
            active={i === top}
            enterFrom={{ x: 0, y: 0, z: 2.5 }}
            exitTo={{ x: 0, y: 0, z: 2.5 }}
          />
        ))}
      </AnimatePresence>

      <AnimatePresence>
        {step.timers.map((t, i) => (
          <IsoBlock
            key={`timers-${t.id}`}
            at={{ x: TIMERS.x + 0.3 + i * 3.7, y: TIMERS.y + 0.4, z: 0 }}
            {...TIMER}
            tone="macro"
            label={t.label}
            enterFrom={{ x: -3, y: 0, z: 1.5 }}
            exitTo={{ x: 0, y: 0, z: 2 }}
          />
        ))}
      </AnimatePresence>

      {/* The shutdown plan, in the order it must happen. */}
      {PHASES.map((p, i) => (
        <IsoBlock
          key={`plan-${p}`}
          at={{ x: PLAN.x + 0.3 + i * 2.95, y: PLAN.y + 0.25, z: 0 }}
          {...PLATE}
          tone={phaseTone[step.plan[p]]}
          label={PHASE_LABEL[p]}
          labelOn="top"
          active={step.plan[p] === 'now'}
        />
      ))}
    </svg>
  )
}
