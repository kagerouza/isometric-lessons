import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, IsoRing, viewBoxFor, type ShadeName } from '../../../iso'
import type { Plate, Step } from './steps'

/*
 * Floor plan (world units), 12 × 10. Three pads step (+3.8, −2.6) so they read nearly level on screen: the messages
 * your code keeps on the left, this call to the model in the middle, your tools and their last result on the right.
 *
 *   messages  x 0.3..3.9   y 5.4..9.8   up to five plates (user, tool_use, tool_result, tool_use, tool_result)
 *   call      x 4.1..7.7   y 2.8..6.0   turn · stop_reason · the block that came back
 *   tools     x 7.9..11.5  y 0.2..3.4   get_order · get_shipping · the last result
 */
const COLS = 12
const ROWS = 10
const MSGS = { x: 0.3, y: 5.4 }
const CALL = { x: 4.1, y: 2.8 }
const TOOLS = { x: 7.9, y: 0.2 }

const TONE: Record<Plate['state'], ShadeName> = {
  focus: 'stack',
  held: 'macro',
  ok: 'micro',
  cost: 'webapi',
  idle: 'neutral',
}
const lift = { x: 0, y: 0, z: 1 }

function Plates({ items, at, gap, d, enterFrom }: {
  items: Plate[]
  at: { x: number; y: number }
  gap: number
  d: number
  enterFrom: { x: number; y: number; z: number }
}) {
  return (
    <AnimatePresence mode="popLayout">
      {items.map((t, i) => (
        <IsoBlock
          key={t.id}
          at={{ x: at.x + 0.2, y: at.y + 0.3 + i * gap, z: 0 }}
          w={3.2}
          d={d}
          h={t.state === 'cost' ? 0.3 : 0.2}
          tone={TONE[t.state]}
          label={t.label}
          labelOn="top"
          active={t.state === 'focus'}
          enterFrom={enterFrom}
          exitTo={lift}
        />
      ))}
    </AnimatePresence>
  )
}

export function Scene({ step }: { step: Step }) {
  const { msgs, call, tools, alert } = step
  const names = (ps: Plate[]) => ps.map((p) => p.label).join(', ') || 'none'
  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Messages: ${names(msgs)}. Model call: ${names(call)}. Tools: ${names(tools)}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={MSGS.x} y={MSGS.y} w={3.6} d={4.4} tone="macro" label="messages" active={msgs.some((m) => m.state === 'focus')} />
      <IsoPad x={CALL.x} y={CALL.y} w={3.6} d={3.2} tone="stack" label="model call" active={call.some((c) => c.state === 'focus')} />
      <IsoPad x={TOOLS.x} y={TOOLS.y} w={3.6} d={3.2} tone="micro" label="your tools" active={tools.some((t) => t.state === 'focus')} />

      {/* Rings before plates, then back to front: tools, the call, the messages. */}
      {alert === 'tools' && <IsoRing cx={TOOLS.x + 1.8} cy={TOOLS.y + 1.6} r={2} spinning={false} tone="alert" />}
      {alert === 'call' && <IsoRing cx={CALL.x + 1.8} cy={CALL.y + 1.6} r={2} spinning={false} tone="alert" />}
      <Plates items={tools} at={TOOLS} gap={0.95} d={0.75} enterFrom={{ x: -3.8, y: 2.6, z: 0.6 }} />
      <Plates items={call} at={CALL} gap={0.95} d={0.75} enterFrom={{ x: 3.8, y: -2.6, z: 0.6 }} />
      <Plates items={msgs} at={MSGS} gap={0.8} d={0.65} enterFrom={{ x: 3.8, y: -2.6, z: 0.6 }} />
    </svg>
  )
}
