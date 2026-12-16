import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, IsoRing, viewBoxFor, type ShadeName } from '../../../iso'
import type { Plate, Step } from './steps'

/*
 * Floor plan (world units), 12 × 9. Three pads step (+3.8, −2.6) so they read nearly level on screen: the app's root
 * on the left (what it provides, the slot content it writes), what crosses between components in the middle (slot
 * props going up, provided values going down), what List and Badge render on the right.
 *
 *   left      x 0.3..3.9   y 4.6..8.8   the statement in focus, then the root's ref
 *   middle    x 4.1..7.7   y 2.0..6.2   one plate per slot prop object or provided key
 *   right     x 7.9..11.5  y 0.0..4.2   one plate per rendered row or badge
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

export function Scene({ step }: { step: Step }) {
  const { left, mid, right } = step
  const list = (ps: Plate[]) => ps.map((p) => p.label).join(', ') || 'none'
  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Root: ${list(left)}. Slot props and provided values: ${list(mid)}. Rendered: ${list(right)}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={LEFT.x} y={LEFT.y} w={W} d={D} tone="stack" label="root" active={left.length > 0} />
      <IsoPad x={MID.x} y={MID.y} w={W} d={D} tone="macro" label="slot & provide" active={mid.length > 0} />
      <IsoPad x={RIGHT.x} y={RIGHT.y} w={W} d={D} tone="micro" label="List, Badge" active={right.length > 0} />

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
