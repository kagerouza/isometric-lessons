import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, IsoRing, viewBoxFor, type ShadeName } from '../../../iso'
import type { Plate, Step } from './steps'

/*
 * Floor plan (world units), 12 × 9. Three pads step (+3.8, −2.6) so they read nearly level on screen: what you typed
 * on the left, what bash does to it in the middle, and the words the command receives on the right.
 *
 *   typed   x 0.3..3.9   y 4.6..8.8   the line in focus, then the variables it uses
 *   bash    x 4.1..7.7   y 2.0..6.2   the rule that fires this step, files a glob matched
 *   argv    x 7.9..11.5  y 0.0..4.2   one plate per word the command receives, up to 4
 */
const COLS = 12
const ROWS = 9
const TYPED = { x: 0.3, y: 4.6 }
const BASH = { x: 4.1, y: 2.0 }
const ARGV = { x: 7.9, y: 0 }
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
  const { typed, bash, argv } = step
  const list = (ps: Plate[]) => ps.map((p) => p.label).join(', ') || 'none'
  const alerts = argv.map((p, i) => ({ p, i })).filter(({ p }) => p.alert)
  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.2)}
      className="h-auto w-full"
      role="img"
      aria-label={`You typed: ${list(typed)}. Bash: ${list(bash)}. The command receives: ${list(argv)}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={TYPED.x} y={TYPED.y} w={W} d={D} tone="stack" label="you typed" active={typed.length > 0} />
      <IsoPad x={BASH.x} y={BASH.y} w={W} d={D} tone="macro" label="bash" active={bash.length > 0} />
      <IsoPad x={ARGV.x} y={ARGV.y} w={W} d={D} tone="micro" label={`argv: ${argv.length} word${argv.length === 1 ? '' : 's'}`} active={argv.length > 0} />

      {/* Back to front: argv, bash, then what you typed. Rings before plates so they never cover a label. */}
      {alerts.map(({ p, i }) => (
        <IsoRing key={`ring-${p.id}`} cx={ARGV.x + W / 2} cy={ARGV.y + 0.3 + i * GAP + 0.38} r={1.5} spinning={false} tone="alert" />
      ))}
      <Plates plates={argv} at={ARGV} enterFrom={fromLeft} />
      <Plates plates={bash} at={BASH} enterFrom={fromLeft} />
      <Plates plates={typed} at={TYPED} enterFrom={{ x: 0, y: 1, z: 0.6 }} />
    </svg>
  )
}
