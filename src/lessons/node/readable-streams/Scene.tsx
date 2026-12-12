import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { FLOOR_TEXT_X, IsoArrow, IsoBlock, IsoGrid, IsoLink, IsoPad, pts, shades, toIso, viewBoxFor, type ShadeName } from '../../../iso'
import { HWM, type SourceState, type Step } from './steps'

/*
 * Floor plan (world units). Same stream vocabulary as the backpressure lesson: chunks
 * travel +x across a sky buffer pad, head at the right end, a dashed hwm marker, and a
 * coral outline once the buffer holds highWaterMark chunks or more.
 *
 *   lane           y 0.6..1.8
 *   source         x 0.2..2.2     the _read() function that pushes chunks
 *   buffer pad     x 2.7..6.7     4 one-tile slots, head (oldest chunk) at x 6.7
 *   hwm marker     x 4.7          2 slots from the head
 *   consumer       x 7.2..9.4     your listener: 'readable' / read() / 'data' / 'end'
 *   consumed row   x 4.4..9.4, y 3.6..4.8   chunks your code received, in order
 */
const COLS = 9.8
const ROWS = 5.8
const LANE_Y = 0.6
const D = 1.2
const SOURCE = { x: 0.2, w: 2, h: 0.7 }
const PAD = { x: 2.7, w: 4 }
const HEAD = PAD.x + PAD.w
const HWM_X = HEAD - HWM
const CONSUMER = { x: 7.2, w: 2.2, h: 0.7 }
const DONE = { x: 4.4, y: 3.6, w: 5 }
const CHUNK = { w: 0.8, d: 1, h: 0.5 }
const DONE_CHUNK = { w: 0.8, d: 1, h: 0.3 }

/** Slot k counted from the head (k = 0 is the oldest chunk, next out). */
const slotX = (k: number) => HEAD - (k + 1) + 0.1
/** Where chunk cN lands in the consumed row. */
const doneX = (id: string) => DONE.x + 0.1 + (Number(id.slice(1)) - 1)

const sourceTone: Record<SourceState, ShadeName> = { run: 'stack', idle: 'neutral', ended: 'micro' }

/** Coral outline around the buffer pad once it holds highWaterMark chunks or more. */
function FullRing() {
  const reduce = useReducedMotion()
  const o = 0.14
  return (
    <motion.polygon
      points={pts([
        { x: PAD.x - o, y: LANE_Y - o },
        { x: HEAD + o, y: LANE_Y - o },
        { x: HEAD + o, y: LANE_Y + D + o },
        { x: PAD.x - o, y: LANE_Y + D + o },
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

function HwmMarker() {
  const at = toIso({ x: HWM_X + 0.08, y: LANE_Y - 0.12 })
  return (
    <g aria-hidden="true">
      <IsoLink
        from={{ x: HWM_X, y: LANE_Y - 0.25, z: 0 }}
        to={{ x: HWM_X, y: LANE_Y + D + 0.25, z: 0 }}
        color={shades.neutral.edge}
        dashed
      />
      <g transform={`translate(${at.sx} ${at.sy})`}>
        <text transform={FLOOR_TEXT_X} fill="#8a99ad" fontFamily="var(--font-mono)" fontSize={10} fontWeight={600} dy={-4}>
          hwm {HWM}
        </text>
      </g>
    </g>
  )
}

export function Scene({ step, stepIndex }: { step: Step; stepIndex: number }) {
  const len = step.buffer.length
  const mid = LANE_Y + D / 2
  const sourceTop = { x: SOURCE.x + SOURCE.w / 2, y: mid, z: SOURCE.h }
  const consumerTop = { x: CONSUMER.x + CONSUMER.w / 2, y: mid, z: CONSUMER.h }

  let arrow = null
  if (step.arrow === 'push') {
    arrow = (
      <IsoArrow
        key={`arrow-${stepIndex}`}
        from={sourceTop}
        to={{ x: slotX(len - 1) + CHUNK.w / 2, y: mid, z: CHUNK.h }}
        color={shades.stack.top}
        arc={1.2}
      />
    )
  } else if (step.arrow === 'readable') {
    arrow = (
      <IsoArrow
        key={`arrow-${stepIndex}`}
        from={{ x: HEAD - 0.5, y: mid, z: CHUNK.h }}
        to={consumerTop}
        color={shades.macro.top}
        arc={1}
      />
    )
  } else if (step.arrow === 'pull') {
    arrow = <IsoArrow key={`arrow-${stepIndex}`} from={consumerTop} to={sourceTop} color={shades.stack.top} arc={2.4} />
  }

  const modeLabel = step.mode === 'none' ? 'consumed' : `consumed · ${step.mode} mode`
  const sourceLabel = step.sourceLabel ?? (step.source === 'ended' ? 'ended' : '_read()')

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.6)}
      className="h-auto w-full"
      role="img"
      aria-label={`Readable stream, ${step.mode === 'none' ? 'no consumer yet' : `${step.mode} mode`}. Buffer: ${
        step.buffer.join(', ') || 'empty'
      } (${len} of highWaterMark ${HWM}${len >= HWM ? ', full' : ''}). Source ${step.source}. Your code received: ${
        step.consumed.join(', ') || 'nothing'
      }.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />

      <IsoPad x={PAD.x} y={LANE_Y} w={PAD.w} d={D} tone="macro" label={`buffer · ${len} / hwm ${HWM}`} active={len > 0} />
      <HwmMarker />
      <AnimatePresence>{len >= HWM && <FullRing key="full" />}</AnimatePresence>

      <IsoBlock
        at={{ x: SOURCE.x, y: LANE_Y, z: 0 }}
        w={SOURCE.w}
        d={D}
        h={SOURCE.h}
        tone={sourceTone[step.source]}
        label={sourceLabel}
        active={step.source === 'run'}
      />

      {/* Back to front along +x: the newest chunk (left) first, the head (right) last. */}
      <AnimatePresence>
        {step.buffer
          .map((c, k) => ({ c, k }))
          .reverse()
          .map(({ c, k }) => (
            <IsoBlock
              key={`buf-${c}`}
              at={{ x: slotX(k), y: LANE_Y + 0.1, z: 0 }}
              {...CHUNK}
              tone="macro"
              label={c}
              enterFrom={{ x: SOURCE.x + 1 - slotX(k), y: 0, z: 1.4 }}
              exitTo={{ x: doneX(c) - slotX(0), y: DONE.y - LANE_Y, z: 0.4 }}
            />
          ))}
      </AnimatePresence>

      <IsoBlock
        at={{ x: CONSUMER.x, y: LANE_Y, z: 0 }}
        w={CONSUMER.w}
        d={D}
        h={CONSUMER.h}
        tone={step.consumerRunning ? 'stack' : 'neutral'}
        label={step.consumerLabel}
        active={step.consumerRunning}
      />

      <IsoPad x={DONE.x} y={DONE.y} w={DONE.w} d={D} tone="micro" label={modeLabel} active={step.consumed.length > 0} />
      <AnimatePresence>
        {step.consumed.map((c) => (
          <IsoBlock
            key={`done-${c}`}
            at={{ x: doneX(c), y: DONE.y + 0.1, z: 0 }}
            {...DONE_CHUNK}
            tone="micro"
            label={c}
            enterFrom={{ x: slotX(0) - doneX(c), y: LANE_Y - DONE.y, z: 0.6 }}
          />
        ))}
      </AnimatePresence>

      <AnimatePresence>{arrow}</AnimatePresence>
    </svg>
  )
}
