import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { FLOOR_TEXT_X, IsoArrow, IsoBlock, IsoGrid, IsoLink, IsoPad, pts, shades, toIso, viewBoxFor, type ShadeName } from '../../../iso'
import { HWM, type Lane, type Lanes, type ProducerState, type Step } from './steps'

/*
 * Floor plan (world units). Two identical lanes, one per Writable; chunks travel +x.
 *
 *   lane a (greedy)  y 0.6..1.8     lane b (polite)  y 4.4..5.6
 *   producer         x 0.2..2.2     the code calling write()
 *   buffer pad       x 2.7..8.7     6 one-tile slots, head at the right end (x 8.7).
 *                                   Slot 0 is the chunk inside _write; it still counts.
 *   hwm marker       x 5.7          3 slots from the head: chunks left of it are over the limit
 *   disk             x 9.1..11.0    the slow _write (setTimeout), with a running total
 */
const COLS = 11.3
const ROWS = 7.4
const LANE_Y: Record<Lanes, number> = { a: 0.6, b: 4.4 }
const D = 1.2
const PRODUCER = { x: 0.2, w: 2, h: 0.7 }
const PAD = { x: 2.7, w: 6 }
const HEAD = PAD.x + PAD.w
const HWM_X = HEAD - HWM
const DISK = { x: 9.1, w: 1.9, h: 0.9 }
const CHUNK = { w: 0.8, d: 1, h: 0.5 }

const slotX = (k: number) => HEAD - (k + 1) + 0.1

const producerTone: Record<ProducerState, ShadeName> = { run: 'stack', wait: 'macro', idle: 'neutral', done: 'micro' }
const NAME: Record<Lanes, string> = { a: 'greedy', b: 'polite' }

/** Coral outline around a buffer pad that has reached highWaterMark. */
function FullRing({ y }: { y: number }) {
  const reduce = useReducedMotion()
  const o = 0.14
  return (
    <motion.polygon
      points={pts([
        { x: PAD.x - o, y: y - o },
        { x: HEAD + o, y: y - o },
        { x: HEAD + o, y: y + D + o },
        { x: PAD.x - o, y: y + D + o },
      ])}
      fill="none"
      stroke={shades.webapi.left}
      strokeWidth={2.5}
      strokeLinejoin="round"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reduce ? 0 : 0.22 }}
      pointerEvents="none"
    />
  )
}

function HwmMarker({ y }: { y: number }) {
  const at = toIso({ x: HWM_X + 0.08, y: y - 0.12 })
  return (
    <g aria-hidden="true">
      <IsoLink from={{ x: HWM_X, y: y - 0.25, z: 0 }} to={{ x: HWM_X, y: y + D + 0.25, z: 0 }} color={shades.neutral.edge} dashed />
      <g transform={`translate(${at.sx} ${at.sy})`}>
        <text transform={FLOOR_TEXT_X} fill="#8a99ad" fontFamily="var(--font-mono)" fontSize={10} fontWeight={600} dy={-4}>
          hwm {HWM}
        </text>
      </g>
    </g>
  )
}

function LaneView({ id, lane, focused }: { id: Lanes; lane: Lane; focused: boolean }) {
  const y = LANE_Y[id]
  const len = lane.chunks.length
  return (
    <g>
      <IsoPad
        x={PAD.x}
        y={y}
        w={PAD.w}
        d={D}
        tone="macro"
        label={`${id} · length ${len} / hwm ${HWM}`}
        active={focused}
      />
      <HwmMarker y={y} />
      <AnimatePresence>{len >= HWM && <FullRing key={`full-${id}`} y={y} />}</AnimatePresence>

      <IsoBlock
        at={{ x: PRODUCER.x, y, z: 0 }}
        w={PRODUCER.w}
        d={D}
        h={PRODUCER.h}
        tone={producerTone[lane.producer]}
        label={NAME[id]}
        active={lane.producer === 'run'}
      />

      {/* Back to front along +x: the newest chunk (left) first, the one in _write last. */}
      <AnimatePresence>
        {lane.chunks
          .map((c, k) => ({ c, k }))
          .reverse()
          .map(({ c, k }) => (
            <IsoBlock
              key={`chunk-${c}`}
              at={{ x: slotX(k), y: y + 0.1, z: 0 }}
              {...CHUNK}
              tone={k === 0 ? 'webapi' : 'macro'}
              label={c.slice(1)}
              active={k === 0}
              enterFrom={{ x: PRODUCER.x + 1 - slotX(k), y: 0, z: 1.4 }}
              exitTo={{ x: 1.6, y: 0, z: 0.6 }}
            />
          ))}
      </AnimatePresence>

      <IsoBlock at={{ x: DISK.x, y, z: 0 }} w={DISK.w} d={D} h={DISK.h} tone="webapi" label={`wrote ${lane.wrote}`} />
    </g>
  )
}

export function Scene({ step, stepIndex }: { step: Step; stepIndex: number }) {
  const focus = new Set(step.focus ?? [])
  const arrow = step.arrow
  const describe = (id: Lanes) => {
    const l = step[id]
    return `${NAME[id]} sink: ${l.chunks.length} of ${HWM} in the buffer${l.chunks.length >= HWM ? ' (full)' : ''}, ${l.wrote} written, producer ${l.producer}`
  }

  let arrowEl = null
  if (arrow) {
    const y = LANE_Y[arrow.lane] + D / 2
    const producerTop = { x: PRODUCER.x + PRODUCER.w / 2, y, z: PRODUCER.h }
    if (arrow.kind === 'write') {
      const k = step[arrow.lane].chunks.length - 1
      arrowEl = (
        <IsoArrow
          key={`arrow-${stepIndex}`}
          from={producerTop}
          to={{ x: slotX(k) + CHUNK.w / 2, y, z: CHUNK.h }}
          color={shades.stack.top}
          arc={1.2}
        />
      )
    } else {
      arrowEl = (
        <IsoArrow
          key={`arrow-${stepIndex}`}
          from={{ x: HWM_X, y, z: 0.1 }}
          to={producerTop}
          color={shades.micro.top}
          arc={1.4}
        />
      )
    }
  }

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Backpressure. ${describe('a')}. ${describe('b')}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <LaneView id="a" lane={step.a} focused={focus.has('a')} />
      <LaneView id="b" lane={step.b} focused={focus.has('b')} />
      <AnimatePresence>{arrowEl}</AnimatePresence>
    </svg>
  )
}
