import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoLink, shades, viewBoxFor, type ShadeName } from '../../../iso'
import type { SnapId, SnapState, Step, Timer, TimerState } from './steps'

/*
 * Floor plan (world units). Three rows, back to front, each further forward (larger x + y):
 *
 *   fiber state     centre (2.0, 2.0)                        x + y = 4
 *   render #1..#3   centres (2.3, 6.7) (4.8, 4.2) (7.3, 1.7)  x + y = 9, on the anti-diagonal so
 *                   they sit level on screen, oldest on the left
 *   intervals       [] at (5.2, 7.8), [count] at (7.7, 5.3)   x + y = 13
 *
 * Solid lines join an interval to the render its callback closes over; a dashed line shows
 * React handing state to the render that is running.
 */
const COLS = 9.6
const ROWS = 9
const SNAP = { w: 3, d: 1.6, h: 0.7 }
const TIMER = { w: 3, d: 1.4, h: 0.6 }
const FIBER = { w: 3, d: 1.6, h: 0.5 }

const FIBER_C = { x: 2.0, y: 2.0 }
const SNAP_C: Record<SnapId, { x: number; y: number }> = {
  s1: { x: 2.3, y: 6.7 },
  s2: { x: 4.8, y: 4.2 },
  s3: { x: 7.3, y: 1.7 },
}
const TIMER_C: Record<Timer['kind'], { x: number; y: number }> = {
  a: { x: 5.2, y: 7.8 },
  b: { x: 7.7, y: 5.3 },
}
const SNAP_IDS: SnapId[] = ['s1', 's2', 's3']
const SNAP_NAME: Record<SnapId, string> = { s1: '#1', s2: '#2', s3: '#3' }
const SNAP_COUNT: Record<SnapId, number> = { s1: 0, s2: 1, s3: 2 }
const TIMER_LABEL: Record<Timer['kind'], string> = { a: 'timer []', b: 'timer [count]' }

const snapTone: Record<SnapState, ShadeName> = { render: 'stack', focus: 'stack', latest: 'macro', old: 'neutral' }
const timerTone: Record<TimerState, ShadeName> = { new: 'macro', kept: 'micro', fire: 'stack', idle: 'neutral' }

const corner = (c: { x: number; y: number }, s: { w: number; d: number }) => ({ x: c.x - s.w / 2, y: c.y - s.d / 2, z: 0 })
const floorAt = (c: { x: number; y: number }) => ({ ...c, z: 0 })

export function Scene({ step }: { step: Step }) {
  const { fiber, snaps, timers } = step
  const present = SNAP_IDS.filter((id) => snaps[id])
  const rendering = present.find((id) => snaps[id] === 'render')

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Fiber ${fiber?.label ?? 'empty'}. Renders: ${
        present.map((id) => `${SNAP_NAME[id]} count ${SNAP_COUNT[id]} (${snaps[id]})`).join(', ') || 'none'
      }. Intervals: ${timers.map((t) => `${TIMER_LABEL[t.kind]} reads render ${SNAP_NAME[t.of]}`).join(', ') || 'none'}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />

      {/* Links first so the blocks cover their ends. */}
      <AnimatePresence>
        {rendering && fiber && (
          <IsoLink
            key={`hand-${rendering}`}
            from={floorAt(FIBER_C)}
            to={floorAt(SNAP_C[rendering])}
            color={shades.stack.top}
            dashed
            active
          />
        )}
        {timers.map((t) => (
          <IsoLink
            key={`closure-${t.id}`}
            from={floorAt(TIMER_C[t.kind])}
            to={floorAt(SNAP_C[t.of])}
            color={t.state === 'fire' ? shades.stack.top : shades.neutral.edge}
            active={t.state === 'fire'}
          />
        ))}
      </AnimatePresence>

      <AnimatePresence>
        {fiber && (
          <IsoBlock
            key="fiber"
            at={corner(FIBER_C, FIBER)}
            {...FIBER}
            tone={fiber.queued ? 'webapi' : 'macro'}
            label={fiber.label}
            active={fiber.queued}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {present.map((id) => (
          <IsoBlock
            key={`snap-${id}`}
            at={corner(SNAP_C[id], SNAP)}
            {...SNAP}
            tone={snapTone[snaps[id]!]}
            label={`${SNAP_NAME[id]} count=${SNAP_COUNT[id]}`}
            active={snaps[id] === 'render' || snaps[id] === 'focus'}
            enterFrom={{ x: -2, y: -2, z: 1.5 }}
            exitTo={{ x: 0, y: 0, z: 1.5 }}
          />
        ))}
      </AnimatePresence>

      <AnimatePresence>
        {timers.map((t) => (
          <IsoBlock
            key={`timer-${t.id}`}
            at={corner(TIMER_C[t.kind], TIMER)}
            {...TIMER}
            tone={timerTone[t.state]}
            label={TIMER_LABEL[t.kind]}
            active={t.state === 'fire'}
            enterFrom={{ x: -2, y: -2, z: 1.5 }}
            exitTo={{ x: 0, y: 0, z: 2.5 }}
          />
        ))}
      </AnimatePresence>
    </svg>
  )
}
