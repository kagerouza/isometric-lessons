import { AnimatePresence, motion } from 'motion/react'
import { IsoArrow, IsoBlock, IsoGrid, IsoPad, IsoRing, depth, shades, toIso, viewBoxFor, type Point3, type ShadeName } from '../../../iso'
import { PHASES, type Cb, type Phase, type Seg, type Step, type Zone } from './steps'

/*
 * Floor plan (world units, 1 = one tile). Back: the libuv loop as a ring of phase pads around
 * the main thread (the loop-phases layout, scaled down). Front: a timeline where 1 tile = 100 ms.
 *
 *   loop ring     centre (4.6, 4.6), r 3.4, pads 2.2 × 2.2, clockwise from the back:
 *                 timers (2.20, 2.20) · pending (6.14, 1.57) · poll (7.96, 5.13)
 *                 check (5.13, 7.96) · close (1.57, 6.14)
 *   main thread   x 3.6..5.6,  y 3.6..5.6
 *   libuv / OS    x 7.4..9.4,  y 7.4..9.4
 *   timeline      x 0..10.2,   y 10.3..12.9
 *                   run row  (main-thread work)   y 10.45..11.45
 *                   wait row (timer was due, waiting) y 11.75..12.55
 *                 bar x = 0.1 + ms / 100; a light cursor marks "now".
 */
const COLS = 10.2
const ROWS = 13.8

const C = { x: 4.6, y: 4.6 }
const R = 3.4
const PAD = 2.2
const BLOCK = { w: 2, d: 0.9, h: 0.5 }

// Screen angle −90° (top) then every 72° clockwise; on the floor that is φ = −135° + k·72°.
const CENTRE = Object.fromEntries(
  PHASES.map((p, k) => {
    const phi = ((-135 + k * 72) * Math.PI) / 180
    return [p, { x: C.x + R * Math.cos(phi), y: C.y + R * Math.sin(phi) }]
  }),
) as Record<Phase, { x: number; y: number }>

const MAIN = { x: 3.6, y: 3.6, w: 2, d: 2 }
const OS = { x: 7.4, y: 7.4, w: 2, d: 2 }
const TL = { x: 0, y: 10.3, w: COLS, d: 2.6 }
const ROW = {
  run: { y: 10.45, d: 1, h: 0.3 },
  wait: { y: 11.75, d: 0.8, h: 0.2 },
}
const msX = (ms: number) => 0.1 + ms / 100

function centreOf(zone: Zone) {
  if (zone === 'main') return { x: MAIN.x + MAIN.w / 2, y: MAIN.y + MAIN.d / 2 }
  if (zone === 'os') return { x: OS.x + OS.w / 2, y: OS.y + OS.d / 2 }
  return CENTRE[zone]
}

const arrowColor = (zone: Zone) =>
  zone === 'main' ? shades.stack.left : zone === 'os' ? shades.webapi.left : shades.macro.left

const segTone: Record<Seg['state'], ShadeName> = {
  running: 'stack',
  done: 'neutral',
  waiting: 'macro',
  delivered: 'micro',
}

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
  step.os.forEach((cb, i) => blocks.push({ cb, at: { x: OS.x, y: OS.y + 0.5 + i * 1.1, z: 0 }, tone: 'webapi', active: false }))
  if (step.running) {
    const c = centreOf('main')
    blocks.push({ cb: step.running, at: { x: c.x - BLOCK.w / 2, y: c.y - BLOCK.d / 2, z: 0 }, tone: 'stack', active: true })
  }
  return blocks.sort((a, b) => depth(a.at) - depth(b.at))
}

export function Scene({ step, stepIndex }: { step: Step; stepIndex: number }) {
  const blocks = place(step)
  const main = centreOf('main')
  const bars = [...step.timeline].sort((a, b) => depth({ x: msX(a.from), y: ROW[a.row].y }) - depth({ x: msX(b.from), y: ROW[b.row].y }))
  // The "now" cursor: a line across the timeline that slides along x.
  const cursor = toIso({ x: msX(step.now), y: TL.y + 0.05 })
  const cursorEnd = toIso({ x: 0, y: TL.d - 0.1 })
  const cursorTop = toIso({ x: 0, y: 0, z: 0.9 })

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.5)}
      className="h-auto w-full"
      role="img"
      aria-label={`Event loop ${step.phase ? `in the ${step.phase} phase` : 'not started'}, about ${step.now} ms in. Main thread: ${
        step.running?.label ?? 'idle'
      }. Timeline: ${step.timeline.map((s) => `${s.label} ${s.from}–${s.to} ms ${s.state}`).join(', ') || 'empty'}.`}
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
      <IsoPad {...OS} tone="webapi" label="libuv / OS" active={step.os.length > 0} />
      <IsoPad {...TL} tone="neutral" label="timeline · 1 tile = 100 ms" />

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

      {/* Timeline bars: run row first (further back), then the wait row. */}
      <AnimatePresence>
        {bars.map((s) => (
          <IsoBlock
            key={`bar-${s.id}`}
            at={{ x: msX(s.from), y: ROW[s.row].y, z: 0 }}
            w={Math.max((s.to - s.from) / 100, 0.3)}
            d={ROW[s.row].d}
            h={ROW[s.row].h}
            tone={segTone[s.state]}
            label={s.label}
            labelOn="top"
            active={s.state === 'running'}
            enterFrom={{ x: 0, y: 0, z: 1 }}
          />
        ))}
      </AnimatePresence>

      <motion.g
        initial={false}
        animate={{ x: cursor.sx, y: cursor.sy }}
        transition={{ type: 'spring', stiffness: 260, damping: 26 }}
        pointerEvents="none"
      >
        <line x1={0} y1={0} x2={cursorEnd.sx} y2={cursorEnd.sy} stroke="#e6edf5" strokeWidth={2} strokeOpacity={0.8} />
        <line x1={0} y1={0} x2={cursorTop.sx} y2={cursorTop.sy} stroke="#e6edf5" strokeWidth={2} strokeOpacity={0.8} />
      </motion.g>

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
