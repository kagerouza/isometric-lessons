import { AnimatePresence, motion } from 'motion/react'
import { FLOOR_TEXT_X, IsoBlock, IsoGrid, IsoPad, floor, shades, toIso, viewBoxFor, type ShadeName } from '../../iso'
import type { Mark, Step, Window } from './steps'

/*
 * Floor plan (world units). Time runs along +x: x = 0.6 + t / 25, so 0..300 ms spans x 0.6..12.6.
 *
 *   events lane     y 0..1.4     one block per event (a..e)
 *   debounce lane   y 2.2..4.2   calls at the back (y +0.15), the pending timer as a thin plate in front (y +1.1)
 *   throttle lane   y 5..7       calls at the back, the closed window as a thin plate in front
 *   time ticks      y 8.1        0 · 100 · 200 · 300, and "now" under the amber marker at y 8.75
 */
const COLS = 13.4
const ROWS = 9.4
const tx = (t: number) => 0.6 + t / 25
const LANES = {
  events: { y: 0, d: 1.4 },
  deb: { y: 2.2, d: 2 },
  thr: { y: 5, d: 2 },
}
const CALL = { w: 0.8, d: 0.8, h: 0.5 }
const WIN = { dy: 1.1, d: 0.75, h: 0.1 }

const markTone: Record<Mark['kind'], ShadeName> = { pending: 'stack', fired: 'micro', dropped: 'neutral' }

function FloorText({ x, y, text, fill }: { x: number; y: number; text: string; fill: string }) {
  const p = toIso({ x, y })
  return (
    <g transform={`translate(${p.sx} ${p.sy})`}>
      <text transform={FLOOR_TEXT_X} fill={fill} fontFamily="var(--font-mono)" fontSize={11} fontWeight={600}>
        {text}
      </text>
    </g>
  )
}

function Lane({ lane, marks, win }: { lane: 'deb' | 'thr'; marks: Mark[]; win?: Window }) {
  const y = LANES[lane].y
  return (
    <>
      <AnimatePresence>
        {marks.map((m) => (
          <IsoBlock
            key={`${lane}-${m.id}`}
            at={{ x: tx(m.t) - CALL.w / 2, y: y + 0.15, z: 0 }}
            {...CALL}
            tone={markTone[m.kind]}
            label={m.label}
            active={m.kind === 'pending'}
            enterFrom={{ x: 0, y: -1.5, z: 1 }}
          />
        ))}
      </AnimatePresence>
      <AnimatePresence>
        {win && (
          <IsoBlock
            key={`${lane}-win-${win.from}`}
            at={{ x: tx(win.from), y: y + WIN.dy, z: 0 }}
            w={tx(win.to) - tx(win.from)}
            d={WIN.d}
            h={WIN.h}
            tone="macro"
            label={win.label}
            labelOn="top"
            enterFrom={{ x: 0, y: 0, z: 0.6 }}
          />
        )}
      </AnimatePresence>
    </>
  )
}

export function Scene({ step }: { step: Step }) {
  const now = toIso({ x: tx(step.now), y: 0 })
  const fired = (ms: Mark[]) => ms.filter((m) => m.kind === 'fired').map((m) => m.label).join(', ') || 'none'
  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Debounce and throttle timeline at t=${step.now} ms. Events: ${
        step.events.map((e) => e.id).join(', ') || 'none'
      }. Debounce ran: ${fired(step.deb)}. Throttle ran: ${fired(step.thr)}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={0} {...LANES.events} w={COLS} tone="neutral" label="events" active={step.events.length > 0} />
      <IsoPad x={0} {...LANES.deb} w={COLS} tone="macro" label="debounce 100" active={step.focus !== 'thr'} />
      <IsoPad x={0} {...LANES.thr} w={COLS} tone="macro" label="throttle 100" active={step.focus !== 'deb'} />

      {[0, 100, 200, 300].map((t) => (
        <FloorText key={t} x={tx(t) - 0.15} y={8.1} text={`${t}`} fill={floor.label} />
      ))}

      {/* "now": a thin amber line across all three lanes */}
      <motion.g initial={false} animate={{ x: now.sx, y: now.sy }} transition={{ type: 'spring', stiffness: 260, damping: 26 }}>
        <line
          x1={0}
          y1={0}
          x2={toIso({ x: 0, y: 7.2 }).sx}
          y2={toIso({ x: 0, y: 7.2 }).sy}
          stroke={shades.stack.left}
          strokeWidth={2}
          strokeDasharray="5 4"
        />
      </motion.g>
      <FloorText x={tx(step.now) - 0.2} y={8.75} text={`now ${step.now}`} fill={shades.stack.left} />

      <AnimatePresence>
        {step.events.map((e) => (
          <IsoBlock
            key={`ev-${e.id}`}
            at={{ x: tx(e.t) - CALL.w / 2, y: 0.3, z: 0 }}
            {...CALL}
            tone={e.fresh ? 'stack' : 'macro'}
            label={e.id}
            active={e.fresh}
          />
        ))}
      </AnimatePresence>

      <Lane lane="deb" marks={step.deb} win={step.debWin} />
      <Lane lane="thr" marks={step.thr} win={step.thrWin} />
    </svg>
  )
}
