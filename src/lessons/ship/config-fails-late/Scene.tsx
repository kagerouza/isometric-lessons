import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, IsoRing, viewBoxFor, type ShadeName } from '../../../iso'
import { PADS, type Plate, type Step } from './steps'

/*
 * Floor plan (world units), 12 × 9. Three pads step (+3.8, −2.6) so they read nearly level on screen: where the
 * request or change starts on the left, what handles it in the middle, where it lands on the right. Pad names come
 * from PADS in steps.ts.
 *
 *   left     x 0.3..3.5   y 5.4..8.4   up to 3 plates, 1.0 apart
 *   middle   x 4.1..7.7   y 2.8..7.0   up to 4 plates, 1.0 apart
 *   right    x 8.1..11.7  y 0.2..4.6   up to 4 plates, 1.05 apart; failures get an alert ring under the plate
 */
const COLS = 12
const ROWS = 9
const L = { x: 0.3, y: 5.4 }
const M = { x: 4.1, y: 2.8 }
const R = { x: 8.1, y: 0.2 }

const TONE: Record<Plate['state'], ShadeName> = {
  run: 'stack',
  rest: 'macro',
  ok: 'micro',
  bad: 'webapi',
  idle: 'neutral',
}
const fromLeft = { x: -3.8, y: 2.6, z: 0.6 }
const lift = { x: 0, y: 0, z: 1 }
const height = (p: Plate) => (p.state === 'bad' ? 0.2 : p.state === 'idle' ? 0.08 : 0.14)

function Column({ plates, x, y, w, gap }: { plates: Plate[]; x: number; y: number; w: number; gap: number }) {
  return (
    <AnimatePresence mode="popLayout">
      {plates.map((p, i) => (
        <IsoBlock
          key={p.id}
          at={{ x, y: y + i * gap, z: 0 }}
          w={w}
          d={0.75}
          h={height(p)}
          tone={TONE[p.state]}
          label={p.label}
          labelOn="top"
          active={p.state === 'run'}
          enterFrom={fromLeft}
          exitTo={lift}
        />
      ))}
    </AnimatePresence>
  )
}

export function Scene({ step }: { step: Step }) {
  const { left, mid, right } = step
  const rings = (plates: Plate[], x: number, y: number, gap: number, w: number) =>
    plates.map((p, i) =>
      p.ring ? (
        <IsoRing
          key={`ring-${p.id}`}
          cx={x + w / 2}
          cy={y + i * gap + 0.38}
          r={0.85}
          spinning={false}
          tone="alert"
        />
      ) : null,
    )
  const say = (name: string, plates: Plate[]) =>
    `${name}: ${plates.map((p) => `${p.label} (${p.state})`).join(', ') || 'empty'}`
  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.2)}
      className="h-auto w-full"
      role="img"
      aria-label={`${say(PADS[0], left)}. ${say(PADS[1], mid)}. ${say(PADS[2], right)}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={L.x} y={L.y} w={3.2} d={3} tone="macro" label={PADS[0]} active={left.length > 0} />
      <IsoPad x={M.x} y={M.y} w={3.6} d={4.2} tone="stack" label={PADS[1]} active={mid.some((p) => p.state === 'run')} />
      <IsoPad x={R.x} y={R.y} w={3.6} d={4.4} tone="micro" label={PADS[2]} active={right.length > 0} />

      {/* Back to front: right, middle, left. Rings first in each column, under the plates. */}
      {rings(right, R.x + 0.2, R.y + 0.3, 1.05, 3.2)}
      <Column plates={right} x={R.x + 0.2} y={R.y + 0.3} w={3.2} gap={1.05} />
      {rings(mid, M.x + 0.2, M.y + 0.3, 1.0, 3.2)}
      <Column plates={mid} x={M.x + 0.2} y={M.y + 0.3} w={3.2} gap={1.0} />
      {rings(left, L.x + 0.2, L.y + 0.2, 1.0, 2.8)}
      <Column plates={left} x={L.x + 0.2} y={L.y + 0.2} w={2.8} gap={1.0} />
    </svg>
  )
}
