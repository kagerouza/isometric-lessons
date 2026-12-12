import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { FLOOR_TEXT_X, IsoBlock, IsoGrid, IsoLink, IsoPad, pts, shades, toIso, viewBoxFor, type ShadeName } from '../../../iso'
import type { Chunk, Lane, LaneId, StageState, Step } from './steps'

/*
 * Floor plan (world units). Two lanes, one per chain; chunks travel +x through three stage pads.
 *
 *   lane p (pipe)       y 0.6..2.0      lane l (pipeline)   y 4.6..6.0
 *   source pad          x 0.2..3.2      waiting chunks, next one at the right end
 *   transform pad       x 3.7..6.7      the chunk inside transform()
 *   sink pad            x 7.2..10.2     chunks written, oldest at the left
 *   links               x 3.2..3.7 and 6.7..7.2, only while the stages are connected
 */
const COLS = 10.4
const ROWS = 7.9
const LANE_Y: Record<LaneId, number> = { p: 0.6, l: 4.6 }
const D = 1.4
const SRC = { x: 0.2, w: 3 }
const TF = { x: 3.7, w: 3 }
const SINK = { x: 7.2, w: 3 }
const CHUNK = { w: 0.9, d: 1, h: 0.5 }

const NAMES: Record<LaneId, { title: string; src: string; tf: string }> = {
  p: { title: 'pipe()', src: 's1', tf: 't1' },
  l: { title: 'pipeline()', src: 's2', tf: 't2' },
}

const padTone = (s: StageState): ShadeName => (s === 'open' || s === 'paused' ? 'macro' : 'neutral')
const padLabel = (name: string, s: StageState) => (s === 'new' ? name : `${name} ${s}`)

/** Coral outline around the stage where the error happened. */
function ErrorRing({ y }: { y: number }) {
  const reduce = useReducedMotion()
  const o = 0.14
  return (
    <motion.polygon
      points={pts([
        { x: TF.x - o, y: y - o },
        { x: TF.x + TF.w + o, y: y - o },
        { x: TF.x + TF.w + o, y: y + D + o },
        { x: TF.x - o, y: y + D + o },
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

function FloorText({ x, y, text }: { x: number; y: number; text: string }) {
  const at = toIso({ x, y })
  return (
    <g transform={`translate(${at.sx} ${at.sy})`} aria-hidden="true">
      <text transform={FLOOR_TEXT_X} fill="#8a99ad" fontFamily="var(--font-mono)" fontSize={11} fontWeight={600}>
        {text}
      </text>
    </g>
  )
}

interface Placed {
  chunk: Chunk
  x: number
  tone: ShadeName
  active: boolean
}

function place(lane: Lane): Placed[] {
  const out: Placed[] = []
  lane.waiting.forEach((chunk, k) => out.push({ chunk, x: SRC.x + SRC.w - (k + 1) + 0.05, tone: 'macro', active: false }))
  if (lane.inTf) {
    const bad = lane.failed
    out.push({ chunk: lane.inTf, x: TF.x + (TF.w - CHUNK.w) / 2, tone: bad ? 'webapi' : 'stack', active: true })
  }
  lane.written.forEach((chunk, i) => out.push({ chunk, x: SINK.x + 0.1 + i, tone: 'micro', active: false }))
  return out.sort((a, b) => a.x - b.x)
}

function LaneView({ id, lane, focused }: { id: LaneId; lane: Lane; focused: boolean }) {
  const y = LANE_Y[id]
  const n = NAMES[id]
  const mid = y + D / 2
  const linkColor = shades.macro.left
  return (
    <g>
      <FloorText x={SRC.x + 0.05} y={y - 0.2} text={n.title} />
      <IsoPad x={SRC.x} y={y} w={SRC.w} d={D} tone={padTone(lane.src)} label={padLabel(n.src, lane.src)} active={focused && lane.src !== 'new'} />
      <IsoPad x={TF.x} y={y} w={TF.w} d={D} tone={padTone(lane.tf)} label={padLabel(n.tf, lane.tf)} active={focused && lane.tf !== 'new'} />
      <IsoPad
        x={SINK.x}
        y={y}
        w={SINK.w}
        d={D}
        tone={padTone(lane.sink)}
        label={padLabel('sink', lane.sink)}
        active={focused && lane.sink !== 'new'}
      />
      <AnimatePresence>
        {lane.wired && <IsoLink key={`link-st-${id}`} from={{ x: SRC.x + SRC.w, y: mid }} to={{ x: TF.x, y: mid }} color={linkColor} />}
        {lane.wired && <IsoLink key={`link-tw-${id}`} from={{ x: TF.x + TF.w, y: mid }} to={{ x: SINK.x, y: mid }} color={linkColor} />}
        {lane.failed && <ErrorRing key={`ring-${id}`} y={y} />}
      </AnimatePresence>

      <AnimatePresence>
        {place(lane).map((p) => (
          <IsoBlock
            key={`chunk-${p.chunk.id}`}
            at={{ x: p.x, y: y + 0.2, z: 0 }}
            {...CHUNK}
            tone={p.tone}
            label={p.chunk.label}
            active={p.active}
            enterFrom={{ x: -1.5, y: 0, z: 1.5 }}
            exitTo={{ x: 0, y: 0, z: 1.6 }}
          />
        ))}
      </AnimatePresence>
    </g>
  )
}

export function Scene({ step }: { step: Step }) {
  const focus = new Set(step.focus ?? [])
  const describe = (id: LaneId) => {
    const l = step[id]
    const n = NAMES[id]
    return `${n.title} chain: source ${l.src}, transform ${l.tf}${l.failed ? ' (failed)' : ''}, sink ${l.sink}; waiting ${
      l.waiting.map((c) => c.label).join(', ') || 'none'
    }; written ${l.written.map((c) => c.label).join(', ') || 'none'}`
  }
  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Transform streams. ${describe('p')}. ${describe('l')}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <LaneView id="p" lane={step.p} focused={focus.has('p')} />
      <LaneView id="l" lane={step.l} focused={focus.has('l')} />
    </svg>
  )
}
