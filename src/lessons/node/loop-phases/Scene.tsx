import { AnimatePresence } from 'motion/react'
import { IsoArrow, IsoBlock, IsoGrid, IsoPad, IsoRing, depth, shades, viewBoxFor, type Point3, type ShadeName } from '../../../iso'
import { PHASES, type Cb, type Phase, type Step, type Zone } from './steps'

/*
 * Floor plan (world units, 1 = one tile). The libuv loop is a ring of five phase pads
 * around the main thread, visited clockwise on screen starting at the back:
 *
 *   loop ring     centre (5.2, 5.2), r 3.7 (passes through every pad centre)
 *   timers        centre (2.58, 2.58)     back
 *   pending       centre (6.88, 1.90)     right
 *   poll          centre (8.86, 5.78)     lower right
 *   check         centre (5.78, 8.86)     lower left
 *   close         centre (1.90, 6.88)     left
 *   main thread   x 4.1..6.3,  y 4.1..6.3 (inside the ring)
 *   libuv / OS    x 8.3..10.7, y 8.3..10.7 (front corner, outside the ring)
 *
 * Phase pads are 2.4 × 2.4. Every callback is one block (2.2 × 1.0) that keeps its id,
 * so it slides between zones: OS → phase pad → main thread → gone.
 */
const COLS = 10.8
const ROWS = 11.5

const C = { x: 5.2, y: 5.2 }
const R = 3.7
const PAD = 2.4
const BLOCK = { w: 2.2, d: 1, h: 0.6 }

// Pad centres: screen angle −90° (top) and then every 72° clockwise. On the floor that is
// φ = −135° + k·72°, because the projection turns the floor 45°.
const CENTRE = Object.fromEntries(
  PHASES.map((p, k) => {
    const phi = ((-135 + k * 72) * Math.PI) / 180
    return [p, { x: C.x + R * Math.cos(phi), y: C.y + R * Math.sin(phi) }]
  }),
) as Record<Phase, { x: number; y: number }>

const MAIN = { x: 4.1, y: 4.1, w: 2.2, d: 2.2 }
const OS = { x: 8.3, y: 8.3, w: 2.4, d: 2.4 }

/** Centre of a zone on the floor. */
function centreOf(zone: Zone) {
  if (zone === 'main') return { x: MAIN.x + MAIN.w / 2, y: MAIN.y + MAIN.d / 2 }
  if (zone === 'os') return { x: OS.x + OS.w / 2, y: OS.y + OS.d / 2 }
  return CENTRE[zone]
}

const arrowColor = (zone: Zone) =>
  zone === 'main' ? shades.stack.left : zone === 'os' ? shades.webapi.left : shades.macro.left

interface Placed {
  cb: Cb
  at: Point3
  tone: ShadeName
  active: boolean
}

/** Where every block stands in this step. A block's world position is its back-bottom corner. */
function place(step: Step): Placed[] {
  const blocks: Placed[] = []
  for (const p of PHASES) {
    const c = CENTRE[p]
    step.queued[p].forEach((cb, i) =>
      blocks.push({ cb, at: { x: c.x - BLOCK.w / 2, y: c.y - BLOCK.d / 2, z: i * (BLOCK.h + 0.1) }, tone: 'macro', active: false }),
    )
  }
  step.os.forEach((cb, i) =>
    blocks.push({ cb, at: { x: OS.x + 0.1, y: OS.y + 0.2 + i * 1.1, z: 0 }, tone: 'webapi', active: false }),
  )
  if (step.running) {
    const c = centreOf('main')
    blocks.push({ cb: step.running, at: { x: c.x - BLOCK.w / 2, y: c.y - BLOCK.d / 2, z: 0 }, tone: 'stack', active: true })
  }
  return blocks.sort((a, b) => depth(a.at) - depth(b.at))
}

export function Scene({ step, stepIndex }: { step: Step; stepIndex: number }) {
  const blocks = place(step)
  const main = centreOf('main')
  const waiting = PHASES.filter((p) => step.queued[p].length > 0)
    .map((p) => `${p}: ${step.queued[p].map((c) => c.label).join(', ')}`)
    .join('; ')

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.5)}
      className="h-auto w-full"
      role="img"
      aria-label={`Event loop ${step.phase ? `in the ${step.phase} phase` : 'not started'}. Main thread: ${
        step.running?.label ?? 'idle'
      }. Waiting: ${waiting || 'nothing'}. libuv and OS: ${step.os.map((c) => c.label).join(', ') || 'idle'}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />

      {/* The ring first, so the pads sit on top of it. */}
      <IsoRing cx={C.x} cy={C.y} r={R} spinning={!!step.loop} label="event loop" />

      {/* Pads, back to front. */}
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
      <IsoPad {...OS} tone="webapi" label="libuv / OS" active={step.os.length > 0} />

      {/* Callbacks: one list sorted by depth, keyed by id so each block travels between zones. */}
      <AnimatePresence>
        {blocks.map(({ cb, at, tone, active }) => (
          <IsoBlock
            key={`cb-${cb.id}`}
            at={at}
            {...BLOCK}
            tone={tone}
            label={cb.label}
            active={active}
            // New work is created by the code running on the main thread, so it flies out from there.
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
