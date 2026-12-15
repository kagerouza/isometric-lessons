import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, IsoRing, viewBoxFor, type ShadeName } from '../../../iso'
import type { Plate, Step } from './steps'

/*
 * Floor plan (world units), 12 × 9. Three pads step (+3.8, −2.6) so they read nearly level on screen:
 * the process's memory (providers, the bus) on the left, what happens this step in the middle, what outlives the process (the jobs table, mail sent) on the right.
 *
 *   left    x 0.3..3.9   y 4.6..8.8   up to 4 plates
 *   middle  x 4.1..7.7   y 2.0..6.2   up to 4 plates
 *   right   x 7.9..11.5  y 0.0..4.2   up to 4 plates
 * Pad labels come from the step, so a pad can say what it holds right now.
 */
const COLS = 12
const ROWS = 9
const LEFT = { x: 0.3, y: 4.6 }
const MID = { x: 4.1, y: 2.0 }
const RIGHT = { x: 7.9, y: 0 }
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

function Rings({ plates, at }: { plates: Plate[]; at: { x: number; y: number } }) {
  return plates.map((p, i) =>
    p.alert ? <IsoRing key={`ring-${p.id}`} cx={at.x + W / 2} cy={at.y + 0.3 + i * GAP + 0.38} r={1.5} spinning={false} tone="alert" /> : null,
  )
}

const busy = (ps: Plate[]) => ps.some((p) => p.state === 'focus' || p.state === 'cost')

export function Scene({ step }: { step: Step }) {
  const { left, mid, right, labels } = step
  const list = (ps: Plate[]) => ps.map((p) => p.label).join(', ') || 'none'
  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.2)}
      className="h-auto w-full"
      role="img"
      aria-label={`${labels[0]}: ${list(left)}. ${labels[1]}: ${list(mid)}. ${labels[2]}: ${list(right)}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={LEFT.x} y={LEFT.y} w={W} d={D} tone="macro" label={labels[0]} active={left.length > 0} />
      <IsoPad x={MID.x} y={MID.y} w={W} d={D} tone="stack" label={labels[1]} active={busy(mid)} />
      <IsoPad x={RIGHT.x} y={RIGHT.y} w={W} d={D} tone="micro" label={labels[2]} active={right.length > 0} />

      {/* Back to front: right, middle, then left. Rings before plates so they never cover a label. */}
      <Rings plates={right} at={RIGHT} />
      <Plates plates={right} at={RIGHT} enterFrom={fromLeft} />
      <Rings plates={mid} at={MID} />
      <Plates plates={mid} at={MID} enterFrom={fromLeft} />
      <Rings plates={left} at={LEFT} />
      <Plates plates={left} at={LEFT} enterFrom={{ x: 0, y: 1, z: 0.6 }} />
    </svg>
  )
}
