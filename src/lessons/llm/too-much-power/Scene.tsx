import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, IsoRing, viewBoxFor, type ShadeName } from '../../../iso'
import type { Plate, Step } from './steps'

/*
 * Floor plan (world units), 12 × 10. Three pads step (+3.8, −2.6) so they read nearly level on screen: the agent (the
 * task and the tool calls the model asked for) on the left, what stands between a call and the disk in the middle,
 * the files on the disk on the right.
 *
 *   agent  x 0.3..3.9   y 5.4..9.8   task · list_files · up to three delete calls
 *   gate   x 4.1..7.7   y 2.8..6.0   up to three rule plates (no checks / only /drafts/ / reads run, deletes ask)
 *   disk   x 7.9..11.5  y 0.2..3.8   up to four file plates
 */
const COLS = 12
const ROWS = 10
const AGENT = { x: 0.3, y: 5.4 }
const GATE = { x: 4.1, y: 2.8 }
const DISK = { x: 7.9, y: 0.2 }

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
  const { agent, gate, disk, alert } = step
  const names = (ps: Plate[]) => ps.map((p) => p.label).join(', ') || 'none'
  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Agent: ${names(agent)}. Between the call and the disk: ${names(gate)}. Disk: ${names(disk)}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={AGENT.x} y={AGENT.y} w={3.6} d={4.4} tone="macro" label="agent" active={agent.some((a) => a.state === 'focus')} />
      <IsoPad x={GATE.x} y={GATE.y} w={3.6} d={3.2} tone="stack" label="your code" active={gate.some((g) => g.state === 'focus')} />
      <IsoPad x={DISK.x} y={DISK.y} w={3.6} d={3.8} tone="micro" label="disk" active={disk.some((f) => f.state === 'focus')} />

      {/* Ring before plates, then back to front: the disk, the gate, the agent. */}
      {alert === 'disk' && <IsoRing cx={DISK.x + 1.8} cy={DISK.y + 1.9} r={2.2} spinning={false} tone="alert" />}
      <Plates items={disk} at={DISK} gap={0.85} d={0.7} enterFrom={{ x: 0, y: 1, z: 0.6 }} />
      <Plates items={gate} at={GATE} gap={0.95} d={0.75} enterFrom={{ x: 0, y: 1, z: 0.6 }} />
      <Plates items={agent} at={AGENT} gap={0.8} d={0.65} enterFrom={{ x: 0, y: 1, z: 0.6 }} />
    </svg>
  )
}
