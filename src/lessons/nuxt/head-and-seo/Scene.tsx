import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, IsoRing, viewBoxFor, type ShadeName } from '../../../iso'
import type { Plate, Step } from './steps'

/*
 * Floor plan (world units), 12 × 9. Three pads step (+3.8, −2.6) so they read nearly level on screen: the head calls in your
 * pages on the left, the tags they produce in the middle, who sees them on the right (the server HTML a crawler reads, the browser).
 *
 *   code     x 0.3..3.9   y 4.6..8.8   one plate per head call
 *   head     x 4.1..7.7   y 2.0..6.2   one plate per tag: title, meta
 *   seen     x 7.9..11.5  y 0.0..4.2   server HTML, crawler, browser
 */
const COLS = 12
const ROWS = 9
const MOD = { x: 0.3, y: 4.6 }
const INJ = { x: 4.1, y: 2.0 }
const INST = { x: 7.9, y: 0 }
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
  const { code, head, seen } = step
  const list = (ps: Plate[]) => ps.map((p) => p.label).join(', ') || 'none'
  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Your code: ${list(code)}. Head tags: ${list(head)}. Who sees it: ${list(seen)}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={MOD.x} y={MOD.y} w={W} d={D} tone="stack" label="your code" active={code.length > 0} />
      <IsoPad x={INJ.x} y={INJ.y} w={W} d={D} tone="macro" label="head tags" active={head.length > 0} />
      <IsoPad x={INST.x} y={INST.y} w={W} d={D} tone="micro" label="who sees it" active={seen.length > 0} />

      {/* Back to front: who sees it, the tags, then your code. Rings before plates so they never cover a label. */}
      <Rings plates={seen} at={INST} />
      <Plates plates={seen} at={INST} enterFrom={fromLeft} />
      <Rings plates={head} at={INJ} />
      <Plates plates={head} at={INJ} enterFrom={fromLeft} />
      <Rings plates={code} at={MOD} />
      <Plates plates={code} at={MOD} enterFrom={{ x: 0, y: 1, z: 0.6 }} />
    </svg>
  )
}
