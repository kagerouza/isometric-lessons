import { AnimatePresence } from 'motion/react'
import { IsoArrow, IsoBlock, IsoGrid, IsoPad, IsoRing, depth, shades, viewBoxFor, type Point3 } from '../../../iso'
import type { Phase, Step, Zone } from './steps'

/*
 * Floor plan (world units, 1 = one tile). The request travels clockwise:
 *
 *   back row    V8 · stack   x 0..3,   y 0..3      (JS frames, main thread)
 *               C++ bindings x 4..7,   y 0..3      (binding.open runs here, still main thread)
 *               threadpool   x 8..11.5, y 0..4     four lanes, y 0.25 + i·0.95
 *   front row   libuv loop   ring centre (3.2, 6.6), r 2: five phase plates around it,
 *                            timers → pending → poll → check → close, clockwise on screen
 *               OS           x 8..11.5, y 5.4..8   (the system call)
 */
const COLS = 11.5
const ROWS = 9.6

const V8 = { x: 0, y: 0, w: 3, d: 3 }
const BIND = { x: 4, y: 0, w: 3, d: 3 }
const POOL = { x: 8, y: 0, w: 3.5, d: 4 }
const OS = { x: 8, y: 5.4, w: 3.5, d: 2.6 }
const RING = { cx: 3.2, cy: 6.6, r: 2 }

const LANE = { w: 3.1, d: 0.75 }
const laneY = (i: number) => POOL.y + 0.25 + i * 0.95

const FRAME_H = 0.55
const FRAME_GAP = 0.1

const PHASES: Phase[] = ['timers', 'pending', 'poll', 'check', 'close']
const PLATE = { w: 1.6, d: 1, h: 0.12 }

/** Centre of a phase plate: clockwise on screen, starting at the back (screen-up). */
function phaseCentre(p: Phase) {
  const a = ((225 + PHASES.indexOf(p) * 72) * Math.PI) / 180
  return { x: RING.cx + RING.r * Math.cos(a), y: RING.cy + RING.r * Math.sin(a) }
}

const POLL = phaseCentre('poll')
const REQ_POLL = { w: 1.8, d: 0.8, h: 0.4 }

function anchor(zone: Zone, step: Step): Point3 {
  switch (zone) {
    case 'v8':
      return { x: V8.x + 1.5, y: V8.y + 1.5, z: Math.max(step.stack.length, 1) * (FRAME_H + FRAME_GAP) }
    case 'binding':
      return { x: BIND.x + 1.5, y: BIND.y + 1.5, z: 0.8 }
    case 'pool':
      return { x: POOL.x + 1.75, y: laneY(0) + 0.4, z: 0.4 }
    case 'os':
      return { x: OS.x + 1.75, y: OS.y + 1.2, z: 0.6 }
    case 'poll':
      return { x: POLL.x, y: POLL.y, z: 0.5 }
  }
}

const arrowColor: Record<Zone, string> = {
  v8: shades.stack.left,
  binding: shades.stack.left,
  pool: shades.webapi.left,
  os: shades.webapi.left,
  poll: shades.micro.left,
}

export function Scene({ step, stepIndex }: { step: Step; stepIndex: number }) {
  const focus = new Set(step.focus ?? [])
  const top = step.stack.length - 1
  const req = step.req
  const plates = [...PHASES].sort((a, b) => depth(phaseCentre(a)) - depth(phaseCentre(b)))

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 3)}
      className="h-auto w-full"
      role="img"
      aria-label={`Node runtime. Call stack: ${step.stack.map((f) => f.label).join(', ') || 'empty'}. Request: ${
        req ? `${req.label} in ${req.at}` : 'none'
      }. OS: ${step.os ?? 'idle'}. Event loop: ${step.loop ? `running, ${step.phase ?? ''} phase` : 'not running'}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />

      {/* Pads, back to front */}
      <IsoPad {...V8} tone="stack" label="V8 · stack" active={focus.has('v8')} />
      <IsoPad {...BIND} tone="neutral" label="C++ bindings" active={focus.has('binding')} />
      <IsoPad {...POOL} tone="webapi" label="threadpool" active={focus.has('pool')} />
      {[0, 1, 2, 3].map((i) => (
        <IsoPad
          key={`lane-${i}`}
          x={POOL.x + 0.2}
          y={laneY(i)}
          {...LANE}
          tone={i === 0 && req?.at === 'pool' ? 'webapi' : 'neutral'}
          active={i === 0 && req?.at === 'pool'}
        />
      ))}

      {/* The libuv loop: a ring of phase plates; the current phase is lit. */}
      <IsoRing {...RING} spinning={step.loop} label="libuv event loop" />
      {plates.map((p) => {
        const c = phaseCentre(p)
        const lit = step.loop && step.phase === p
        return (
          <IsoBlock
            key={`phase-${p}`}
            at={{ x: c.x - PLATE.w / 2, y: c.y - PLATE.d / 2, z: 0 }}
            {...PLATE}
            tone={lit ? 'macro' : 'neutral'}
            label={p}
            labelOn="top"
            active={lit}
          />
        )
      })}

      <IsoPad {...OS} tone="webapi" label="OS · disk" active={focus.has('os')} />

      {/* V8's call stack: the main module frame is slate, frames above it run now. */}
      <AnimatePresence>
        {step.stack.map((f, i) => (
          <IsoBlock
            key={`stack-${f.id}`}
            at={{ x: V8.x, y: V8.y, z: i * (FRAME_H + FRAME_GAP) }}
            w={V8.w}
            d={V8.d}
            h={FRAME_H}
            tone={f.id === 'main' && i !== top ? 'neutral' : 'stack'}
            label={f.label}
            active={i === top && f.id !== 'main'}
            enterFrom={{ x: 0, y: 0, z: 2.5 }}
            exitTo={{ x: 0, y: 0, z: 2.5 }}
          />
        ))}
      </AnimatePresence>

      {/* The one request we follow: same key everywhere, so it glides between zones. */}
      <AnimatePresence>
        {req && (
          <IsoBlock
            key="req"
            {...(req.at === 'binding'
              ? { at: { x: BIND.x + 0.1, y: BIND.y + 0.5, z: 0 }, w: 2.8, d: 2, h: 0.6 }
              : req.at === 'pool'
                ? { at: { x: POOL.x + 0.2, y: laneY(0), z: 0 }, w: LANE.w, d: LANE.d, h: 0.35, labelOn: 'top' as const }
                : { at: { x: POLL.x - REQ_POLL.w / 2, y: POLL.y - REQ_POLL.d / 2, z: PLATE.h }, ...REQ_POLL })}
            tone={req.at === 'binding' ? 'stack' : req.at === 'pool' ? 'webapi' : 'micro'}
            label={req.label}
            active={req.at !== 'poll'}
            enterFrom={{ x: -3, y: 0, z: 2 }}
            exitTo={{ x: -4, y: -4, z: 2 }}
          />
        )}
      </AnimatePresence>

      {/* The OS doing the blocking system call for the pool thread. */}
      <AnimatePresence>
        {step.os && (
          <IsoBlock
            key={`os-${step.os}`}
            at={{ x: OS.x + 0.3, y: OS.y + 0.4, z: 0 }}
            w={2.9}
            d={1.6}
            h={0.6}
            tone="webapi"
            label={step.os}
            active
            enterFrom={{ x: 0, y: -4, z: 1 }}
            exitTo={{ x: 0, y: -4, z: 1 }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {step.arrow && (
          <IsoArrow
            key={`arrow-${stepIndex}`}
            from={anchor(step.arrow.from, step)}
            to={anchor(step.arrow.to, step)}
            color={arrowColor[step.arrow.to]}
          />
        )}
      </AnimatePresence>
    </svg>
  )
}
