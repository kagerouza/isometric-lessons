import { AnimatePresence } from 'motion/react'
import { IsoArrow, IsoBlock, IsoGrid, IsoPad, IsoRing, depth, shades, viewBoxFor, type Point3, type ShadeName } from '../../../iso'
import { PHASES, type Cb, type Phase, type Step, type Zone } from './steps'

/*
 * Floor plan (world units, 1 = one tile). The libuv loop is a ring of phase pads around
 * the main thread (same layout as loop-phases); the two queues that cut in line sit in front.
 *
 *   loop ring        centre (5.5, 5.5), r 4.0, pads 2.6 × 2.6, clockwise from the back:
 *                    timers (2.67, 2.67) · pending (7.32, 1.94) · poll (9.45, 6.12)
 *                    check (6.12, 9.45) · close (1.94, 7.32)
 *   main thread      x 4.2..6.8,  y 4.2..6.8 (inside the ring)
 *   nextTick lane    x 0..9,      y 11.9..13.5 (three slots; its label sits in the gap below)
 *   microtask lane   x 0..9,      y 14.6..16.2
 *
 * Lane heads sit at x≈0; new items join behind. Every callback is one block that keeps its id
 * and slides from its queue to the main thread when it runs.
 */
const COLS = 11.2
const ROWS = 16.9

const C = { x: 5.5, y: 5.5 }
const R = 4
const PAD = 2.6
const BLOCK = { w: 2.6, d: 1, h: 0.6 }
const SLOT = 2.9

// Screen angle −90° (top) then every 72° clockwise; on the floor that is φ = −135° + k·72°.
const CENTRE = Object.fromEntries(
  PHASES.map((p, k) => {
    const phi = ((-135 + k * 72) * Math.PI) / 180
    return [p, { x: C.x + R * Math.cos(phi), y: C.y + R * Math.sin(phi) }]
  }),
) as Record<Phase, { x: number; y: number }>

const MAIN = { x: 4.2, y: 4.2, w: 2.6, d: 2.6 }
const TICK = { x: 0, y: 11.9, w: 9, d: 1.6 }
const MICRO = { x: 0, y: 14.6, w: 9, d: 1.6 }

function centreOf(zone: Zone) {
  if (zone === 'main') return { x: MAIN.x + MAIN.w / 2, y: MAIN.y + MAIN.d / 2 }
  if (zone === 'tick') return { x: 0.3 + BLOCK.w / 2, y: TICK.y + TICK.d / 2 }
  if (zone === 'micro') return { x: 0.3 + BLOCK.w / 2, y: MICRO.y + MICRO.d / 2 }
  return CENTRE[zone]
}

const arrowColor = (zone: Zone) =>
  zone === 'main' ? shades.stack.left : zone === 'tick' || zone === 'micro' ? shades.micro.left : shades.macro.left

interface Placed {
  cb: Cb
  at: Point3
  tone: ShadeName
  active: boolean
}

function place(step: Step): Placed[] {
  const blocks: Placed[] = []
  for (const p of PHASES) {
    const c = CENTRE[p]
    step.queued[p].forEach((cb, i) =>
      blocks.push({ cb, at: { x: c.x - BLOCK.w / 2, y: c.y - BLOCK.d / 2, z: i * (BLOCK.h + 0.1) }, tone: 'macro', active: false }),
    )
  }
  const lane = (items: Cb[], y: number) =>
    items.forEach((cb, i) => blocks.push({ cb, at: { x: 0.3 + i * SLOT, y: y + 0.3, z: 0 }, tone: 'micro', active: false }))
  lane(step.ticks, TICK.y)
  lane(step.micro, MICRO.y)
  if (step.running) {
    const c = centreOf('main')
    blocks.push({ cb: step.running, at: { x: c.x - BLOCK.w / 2, y: c.y - BLOCK.d / 2, z: 0 }, tone: 'stack', active: true })
  }
  return blocks.sort((a, b) => depth(a.at) - depth(b.at))
}

export function Scene({ step, stepIndex }: { step: Step; stepIndex: number }) {
  const blocks = place(step)
  const main = centreOf('main')
  const list = (items: Cb[]) => items.map((c) => c.label).join(', ') || 'empty'

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.5)}
      className="h-auto w-full"
      role="img"
      aria-label={`Event loop ${step.phase ? `in the ${step.phase} phase` : 'not started'}. Main thread: ${
        step.running?.label ?? 'idle'
      }. nextTick queue: ${list(step.ticks)}. Microtask queue: ${list(step.micro)}. Timers: ${list(
        step.queued.timers,
      )}. Check: ${list(step.queued.check)}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoRing cx={C.x} cy={C.y} r={R} spinning={!!step.loop} label="event loop" />

      {[...PHASES]
        .sort((a, b) => depth(CENTRE[a]) - depth(CENTRE[b]))
        .map((p) => (
          <IsoPad
            key={p}
            x={CENTRE[p].x - PAD / 2}
            y={CENTRE[p].y - PAD / 2}
            w={PAD}
            d={PAD}
            tone="macro"
            label={p}
            active={step.phase === p}
          />
        ))}
      <IsoPad {...MAIN} tone="stack" label="main thread" active={!!step.running} />
      <IsoPad {...TICK} tone="micro" label="nextTick queue (Node)" active={step.ticks.length > 0} />
      <IsoPad {...MICRO} tone="micro" label="microtask queue (V8)" active={step.micro.length > 0} />

      <AnimatePresence>
        {blocks.map(({ cb, at, tone, active }) => (
          <IsoBlock
            key={`cb-${cb.id}`}
            at={at}
            {...BLOCK}
            tone={tone}
            label={cb.label}
            active={active}
            // Callbacks are queued by the code running on the main thread, so they fly out from there.
            enterFrom={
              cb.id === 'main' ? undefined : { x: main.x - BLOCK.w / 2 - at.x, y: main.y - BLOCK.d / 2 - at.y, z: 1.5 }
            }
          />
        ))}
      </AnimatePresence>

      <AnimatePresence>
        {step.arrow && (
          <IsoArrow
            key={`arrow-${stepIndex}`}
            from={{ ...centreOf(step.arrow.from), z: 0.8 }}
            to={{ ...centreOf(step.arrow.to), z: 0.8 }}
            color={arrowColor(step.arrow.to)}
            arc={1.5}
          />
        )}
      </AnimatePresence>
    </svg>
  )
}
