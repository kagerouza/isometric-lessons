import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, IsoRing, viewBoxFor, type ShadeName } from '../../../iso'
import type { Plate, Step } from './steps'

/*
 * Floor plan (world units), 12 × 9. Three pads step (+3.8, −2.6) so they read nearly level on screen: the request on
 * the left, the interceptors around the handler in the middle, the response on the right. Plates stack front to back; up to 5 fit on a pad
 * (the gap shrinks when there are more than 4).
 *
 *   request  x 0.3..3.9   y 4.6..8.8
 *   middle   x 4.1..7.7   y 2.0..6.2
 *   result   x 7.9..11.5  y 0.0..4.2
 */
const COLS = 12
const ROWS = 9
const LEFT = { x: 0.3, y: 4.6 }
const MID = { x: 4.1, y: 2.0 }
const RIGHT = { x: 7.9, y: 0 }
const W = 3.6
const D = 4.2
const PW = 3.2

const TONE: Record<Plate['state'], ShadeName> = { focus: 'stack', held: 'macro', ok: 'micro', cost: 'webapi', idle: 'neutral' }
const fromLeft = { x: -3.8, y: 2.6, z: 0.6 }
const lift = { x: 0, y: 0, z: 1 }
const gap = (n: number) => (n > 4 ? 0.78 : 0.95)
const depth = (n: number) => (n > 4 ? 0.62 : 0.75)

function Plates({ plates, at, enterFrom }: { plates: Plate[]; at: { x: number; y: number }; enterFrom: typeof lift }) {
  return (
    <AnimatePresence mode="popLayout">
      {plates.map((p, i) => (
        <IsoBlock
          key={p.id}
          at={{ x: at.x + 0.2, y: at.y + 0.3 + i * gap(plates.length), z: 0 }}
          w={PW}
          d={depth(plates.length)}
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
    p.alert ? (
      <IsoRing
        key={`ring-${p.id}`}
        cx={at.x + W / 2}
        cy={at.y + 0.3 + i * gap(plates.length) + depth(plates.length) / 2}
        r={1.5}
        spinning={false}
        tone="alert"
      />
    ) : null,
  )
}

export function Scene({ step }: { step: Step }) {
  const { left, mid, right, leftLabel, midLabel, rightLabel } = step
  const list = (ps: Plate[]) => ps.map((p) => p.label).join(', ') || 'none'
  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.2)}
      className="h-auto w-full"
      role="img"
      aria-label={`${leftLabel}: ${list(left)}. ${midLabel}: ${list(mid)}. ${rightLabel}: ${list(right)}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={LEFT.x} y={LEFT.y} w={W} d={D} tone="stack" label={leftLabel} active={left.length > 0} />
      <IsoPad x={MID.x} y={MID.y} w={W} d={D} tone="macro" label={midLabel} active={mid.some((p) => p.state === 'focus' || p.state === 'cost')} />
      <IsoPad x={RIGHT.x} y={RIGHT.y} w={W} d={D} tone="micro" label={rightLabel} active={right.length > 0} />

      {/* Back to front: the result, the middle, then the request. Rings before plates so they never cover a label. */}
      <Rings plates={right} at={RIGHT} />
      <Plates plates={right} at={RIGHT} enterFrom={fromLeft} />
      <Rings plates={mid} at={MID} />
      <Plates plates={mid} at={MID} enterFrom={fromLeft} />
      <Rings plates={left} at={LEFT} />
      <Plates plates={left} at={LEFT} enterFrom={{ x: 0, y: 1, z: 0.6 }} />
    </svg>
  )
}
