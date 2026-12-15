import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, IsoRing, viewBoxFor, type ShadeName } from '../../../iso'
import type { Plate, Step } from './steps'

/*
 * Floor plan (world units), 12 × 9. Three pads step (+3.8, −2.6) so they read nearly level on screen.
 *
 *   line         x 0.3..3.9   y 4.6..8.8   the line being run, and the shell running it
 *   environment  x 4.1..7.7   y 2.0..6.2   PATH, the variable, which sh
 *   result       x 7.9..11.5  y 0.0..4.2   what the line printed
 */
const COLS = 12
const ROWS = 9
const PADS = [
  { x: 0.3, y: 4.6 },
  { x: 4.1, y: 2.0 },
  { x: 7.9, y: 0 },
]
const W = 3.6
const D = 4.2
const PW = 3.2
const GAP = 0.95

const TONE: Record<Plate['state'], ShadeName> = { focus: 'stack', held: 'macro', ok: 'micro', cost: 'webapi', idle: 'neutral' }
const fromLeft = { x: -3.8, y: 2.6, z: 0.6 }
const lift = { x: 0, y: 0, z: 1 }

function Plates({ plates, at, enterFrom }: { plates: Plate[]; at: { x: number; y: number }; enterFrom: typeof lift }) {
  return (
    <AnimatePresence mode="popLayout">
      {plates.map((p, i) => (
        <IsoBlock
          key={p.id}
          at={{ x: at.x + 0.2, y: at.y + 0.3 + i * GAP, z: 0 }}
          w={PW}
          d={0.75}
          h={p.state === 'cost' ? 0.35 : 0.2}
          tone={TONE[p.state]}
          label={p.label}
          labelOn="top"
          active={p.state === 'focus'}
          enterFrom={enterFrom}
          exitTo={lift}
        />
      ))}
    </AnimatePresence>
  )
}

export function Scene({ step }: { step: Step }) {
  const { left, mid, right } = step
  const labels = step.labels ?? ['terminal', 'environment', 'result']
  const list = (ps: Plate[]) => ps.map((p) => p.label).join(', ') || 'none'
  const rings = [left, mid, right].flatMap((ps, k) => ps.map((p, i) => ({ p, i, k })).filter(({ p }) => p.alert))
  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Line: ${list(left)}. Environment: ${list(mid)}. Result: ${list(right)}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={PADS[0].x} y={PADS[0].y} w={W} d={D} tone="stack" label={labels[0]} active={left.length > 0} />
      <IsoPad x={PADS[1].x} y={PADS[1].y} w={W} d={D} tone="macro" label={labels[1]} active={mid.length > 0} />
      <IsoPad x={PADS[2].x} y={PADS[2].y} w={W} d={D} tone="micro" label={labels[2]} active={right.length > 0} />

      {/* Back to front: right, middle, left. Rings before plates so they never cover a label. */}
      {rings.map(({ p, i, k }) => (
        <IsoRing key={`ring-${p.id}`} cx={PADS[k].x + W / 2} cy={PADS[k].y + 0.3 + i * GAP + 0.38} r={1.5} spinning={false} tone="alert" />
      ))}
      <Plates plates={right} at={PADS[2]} enterFrom={fromLeft} />
      <Plates plates={mid} at={PADS[1]} enterFrom={fromLeft} />
      <Plates plates={left} at={PADS[0]} enterFrom={{ x: 0, y: 1, z: 0.6 }} />
    </svg>
  )
}
