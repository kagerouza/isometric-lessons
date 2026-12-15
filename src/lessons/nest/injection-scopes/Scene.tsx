import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, IsoRing, viewBoxFor, type ShadeName } from '../../../iso'
import type { Plate, Step } from './steps'

/*
 * Floor plan (world units), 12 × 9. Three pads step (+3.8, −2.6) so they read nearly level on screen: the providers as
 * declared on the left, the scope each one ends up with in the middle, the instances built so far on the right.
 *
 *   providers  x 0.3..3.9   y 4.6..8.8   name and what it injects, up to 5
 *   scopes     x 4.1..7.7   y 2.0..6.2   once (singleton) or per request
 *   instances  x 7.9..11.5  y 0.0..4.2   one plate per class with its constructor count
 */
const COLS = 12
const ROWS = 9
const DECL = { x: 0.3, y: 4.6 }
const SCOPE = { x: 4.1, y: 2.0 }
const INST = { x: 7.9, y: 0 }
const W = 3.6
const D = 4.2
const PW = 3.2
const GAP = 0.8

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
          d={0.65}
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
    p.alert ? <IsoRing key={`ring-${p.id}`} cx={at.x + W / 2} cy={at.y + 0.3 + i * GAP + 0.33} r={1.4} spinning={false} tone="alert" /> : null,
  )
}

export function Scene({ step }: { step: Step }) {
  const { providers, scopes, instances } = step
  const list = (ps: Plate[]) => ps.map((p) => p.label).join(', ') || 'none'
  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Providers: ${list(providers)}. Scopes: ${list(scopes)}. Instances: ${list(instances)}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={DECL.x} y={DECL.y} w={W} d={D} tone="macro" label="providers" active={providers.some((p) => p.state === 'focus')} />
      <IsoPad x={SCOPE.x} y={SCOPE.y} w={W} d={D} tone="stack" label="scope" active={scopes.length > 0} />
      <IsoPad x={INST.x} y={INST.y} w={W} d={D} tone="micro" label="instances" active={instances.length > 0} />

      {/* Back to front: instances, scopes, then providers. Rings before plates so they never cover a label. */}
      <Rings plates={instances} at={INST} />
      <Plates plates={instances} at={INST} enterFrom={fromLeft} />
      <Rings plates={scopes} at={SCOPE} />
      <Plates plates={scopes} at={SCOPE} enterFrom={fromLeft} />
      <Rings plates={providers} at={DECL} />
      <Plates plates={providers} at={DECL} enterFrom={{ x: 0, y: 1, z: 0.6 }} />
    </svg>
  )
}
