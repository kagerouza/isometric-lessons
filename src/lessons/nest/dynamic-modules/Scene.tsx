import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, IsoRing, viewBoxFor, type ShadeName } from '../../../iso'
import type { Plate, Step } from './steps'

/*
 * Floor plan (world units), 12 × 9. Three pads step (+3.8, −2.6) so they read nearly level on screen: the static calls
 * AppModule imports on the left, the DynamicModule object Nest gets back in the middle, what startup produces on the right.
 *
 *   calls     x 0.3..3.9   y 4.6..8.8   forRoot / forRootAsync
 *   module    x 4.1..7.7   y 2.0..6.2   the returned object: module, the CONFIG provider, exports
 *   result    x 7.9..11.5  y 0.0..4.2   what Db got, or the startup failure
 */
const COLS = 12
const ROWS = 9
const CALLS = { x: 0.3, y: 4.6 }
const MODULE = { x: 4.1, y: 2.0 }
const RESULT = { x: 7.9, y: 0 }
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
  const { calls, module, result } = step
  const list = (ps: Plate[]) => ps.map((p) => p.label).join(', ') || 'none'
  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Calls: ${list(calls)}. Dynamic module: ${list(module)}. Startup: ${list(result)}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={CALLS.x} y={CALLS.y} w={W} d={D} tone="macro" label="imports" active={calls.some((p) => p.state === 'focus')} />
      <IsoPad x={MODULE.x} y={MODULE.y} w={W} d={D} tone="stack" label="DynamicModule" active={module.length > 0} />
      <IsoPad x={RESULT.x} y={RESULT.y} w={W} d={D} tone="micro" label="startup" active={result.length > 0} />

      {/* Back to front: startup, the module object, then the calls. Rings before plates so they never cover a label. */}
      <Rings plates={result} at={RESULT} />
      <Plates plates={result} at={RESULT} enterFrom={fromLeft} />
      <Rings plates={module} at={MODULE} />
      <Plates plates={module} at={MODULE} enterFrom={fromLeft} />
      <Rings plates={calls} at={CALLS} />
      <Plates plates={calls} at={CALLS} enterFrom={{ x: 0, y: 1, z: 0.6 }} />
    </svg>
  )
}
