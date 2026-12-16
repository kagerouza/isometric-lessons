import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, IsoRing, viewBoxFor, type ShadeName } from '../../../iso'
import type { Plate, Step } from './steps'

/*
 * Floor plan (world units), 12 × 9. Three pads step (+3.8, −2.6) so they read nearly level on screen: your code on the
 * left (the statement running and the sources it changes), the computed refs in the middle (cached value or dirty), how
 * many times each getter or method has run on the right.
 *
 *   code     x 0.3..3.9   y 4.6..8.8   the statement in focus, then the sources
 *   cache    x 4.1..7.7   y 2.0..6.2   one plate per computed: name = value, or dirty
 *   runs     x 7.9..11.5  y 0.0..4.2   one plate per getter or method: name ×runs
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
  const { code_, cache, runs } = step
  const list = (ps: Plate[]) => ps.map((p) => p.label).join(', ') || 'none'
  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Your code: ${list(code_)}. Computed: ${list(cache)}. Runs: ${list(runs)}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={MOD.x} y={MOD.y} w={W} d={D} tone="stack" label="your code" active={code_.length > 0} />
      <IsoPad x={INJ.x} y={INJ.y} w={W} d={D} tone="macro" label="computed cache" active={cache.length > 0} />
      <IsoPad x={INST.x} y={INST.y} w={W} d={D} tone="micro" label="getter runs" active={runs.length > 0} />

      {/* Back to front: run counts, the cache, then your code. Rings before plates so they never cover a label. */}
      <Rings plates={runs} at={INST} />
      <Plates plates={runs} at={INST} enterFrom={fromLeft} />
      <Rings plates={cache} at={INJ} />
      <Plates plates={cache} at={INJ} enterFrom={fromLeft} />
      <Rings plates={code_} at={MOD} />
      <Plates plates={code_} at={MOD} enterFrom={{ x: 0, y: 1, z: 0.6 }} />
    </svg>
  )
}
