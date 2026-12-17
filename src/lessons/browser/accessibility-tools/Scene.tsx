import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, IsoRing, viewBoxFor, type ShadeName } from '../../../iso'
import type { Plate, Step } from './steps'

/*
 * Floor plan (world units), 12 × 9. Three pads step (+3.8, −2.6) so they read nearly level on screen: the HTML on the left (the
 * element in question), the Accessibility pane in the middle (role, name, focusable, contrast), what a screen reader or
 * keyboard user gets on the right.
 *
 *   code    x 0.3..3.9   y 4.6..8.8   button, div, input, label, icon button, hint
 *   panel   x 4.1..7.7   y 2.0..6.2   role, name, focusable, contrast ratio
 *   page    x 7.9..11.5  y 0.0..4.2   what a screen reader announces, where Tab goes
 */
const COLS = 12
const ROWS = 9
const SENT = { x: 0.3, y: 4.6 }
const PANEL = { x: 4.1, y: 2.0 }
const LIVE = { x: 7.9, y: 0 }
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
  const { sent, panel, live } = step
  const list = (ps: Plate[]) => ps.map((p) => p.label).join(', ') || 'none'
  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.2)}
      className="h-auto w-full"
      role="img"
      aria-label={`The HTML: ${list(sent)}. The Accessibility pane shows: ${list(panel)}. A screen reader user gets: ${list(live)}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={SENT.x} y={SENT.y} w={W} d={D} tone="stack" label="HTML" active={sent.some((p) => p.state === 'focus')} />
      <IsoPad x={PANEL.x} y={PANEL.y} w={W} d={D} tone="macro" label="Accessibility" active={panel.length > 0} />
      <IsoPad x={LIVE.x} y={LIVE.y} w={W} d={D} tone="micro" label="user gets" active={live.some((p) => p.state === 'focus')} />

      {/* Back to front: the page, the panel, then the HTML. Rings before plates so they never cover a label. */}
      <Rings plates={live} at={LIVE} />
      <Plates plates={live} at={LIVE} enterFrom={lift} />
      <Rings plates={panel} at={PANEL} />
      <Plates plates={panel} at={PANEL} enterFrom={fromLeft} />
      <Rings plates={sent} at={SENT} />
      <Plates plates={sent} at={SENT} enterFrom={lift} />
    </svg>
  )
}
