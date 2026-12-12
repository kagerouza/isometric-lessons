import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, viewBoxFor, type Point3, type ShadeName } from '../../../iso'
import type { Packet, StageId, StageState, Step } from './steps'

/*
 * Floor plan (world units), 12 × 7. Client on the left, server on the right, the network as a lane between them.
 *
 *   round trips    x 0.3..3.4,  y 0.5..1.5   a counter plate, back left
 *   resolver       x 4.3..7.7,  y 0.3..1.9   the resolver the client asks for addresses (back middle)
 *   client         x 0.3..2.9,  y 2.4..4.8
 *   network lane   x 3.1..8.9,  y 3.0..4.2   packets fly along it (stable ids): near the client x 3.3, mid 4.9,
 *                                            near the server 6.4
 *   server         x 9.1..11.7, y 2.4..4.8
 *   stages         y 5.4..6.4, four plates: DNS, TCP, TLS, HTTP (front row)
 *
 * A packet's label carries its direction (→ toward the server, ← back to the client), so the step reads without
 * the animation too.
 */
const COLS = 12
const ROWS = 7
const PKT = { w: 2.5, d: 0.8, h: 0.4 }

const SPOT: Record<Packet['at'], Point3> = {
  client: { x: 3.3, y: 3.2, z: 0 },
  lane: { x: 4.9, y: 3.2, z: 0 },
  server: { x: 6.4, y: 3.2, z: 0 },
  resolver: { x: 4.8, y: 2.0, z: 0 },
}
/** Where a packet flies in from, relative to its spot: from whoever sent it. */
function enterFrom(p: Packet): Point3 {
  if (p.at === 'resolver') return { x: -1.5, y: 1.2, z: 0 }
  if (p.id === 'a') return { x: 1, y: -1.2, z: 0 }
  return p.dir === 'out' ? { x: -3, y: 0, z: 0 } : { x: 3, y: 0, z: 0 }
}

const STAGES: { id: StageId; label: string; skip?: string }[] = [
  { id: 'dns', label: 'DNS' },
  { id: 'tcp', label: 'TCP' },
  { id: 'tls', label: 'TLS', skip: 'TLS · skipped' },
  { id: 'http', label: 'HTTP' },
]
const stageTone = (s: StageState): ShadeName => (s === 'now' ? 'stack' : s === 'done' ? 'micro' : 'neutral')

export function Scene({ step }: { step: Step }) {
  const { stages, packets, focus, trips } = step
  const boxTone = (id: 'client' | 'server' | 'resolver'): ShadeName => (focus === id ? 'stack' : 'neutral')
  const label = (p: Packet) => (p.label.length > 9 ? p.label : p.dir === 'out' ? `${p.label} →` : `← ${p.label}`)

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Stages: ${STAGES.map((s) => `${s.label} ${stages[s.id]}`).join(', ')}. ${trips} round trips so far.${
        packets.length ? ` In flight: ${packets.map((p) => p.label).join(', ')}.` : ''
      }`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={4.3} y={0.3} w={3.4} d={1.6} tone="neutral" label="dns" active={focus === 'resolver'} />
      <IsoPad x={0.3} y={2.4} w={2.6} d={2.4} tone="neutral" label="client" active={focus === 'client'} />
      <IsoPad x={3.1} y={3.0} w={5.8} d={1.2} tone="macro" label="network" active={packets.length > 0} />
      <IsoPad x={9.1} y={2.4} w={2.6} d={2.4} tone="neutral" label="server" active={focus === 'server'} />

      <IsoBlock at={{ x: 0.3, y: 0.5, z: 0 }} w={3.1} d={1} h={0.25} tone="neutral" label={`round trips: ${trips}`} labelOn="top" />
      <IsoBlock at={{ x: 4.8, y: 0.6, z: 0 }} w={2.4} d={1} h={0.7} tone={boxTone('resolver')} label="resolver" active={focus === 'resolver'} />
      <IsoBlock at={{ x: 0.5, y: 2.9, z: 0 }} w={2.2} d={1.4} h={0.9} tone={boxTone('client')} label="client" active={focus === 'client'} />
      <IsoBlock at={{ x: 9.3, y: 2.9, z: 0 }} w={2.2} d={1.4} h={0.9} tone={boxTone('server')} label="server" active={focus === 'server'} />

      <AnimatePresence>
        {packets.map((p) => (
          <IsoBlock
            key={`pkt-${p.id}`}
            at={SPOT[p.at]}
            w={PKT.w}
            d={PKT.d}
            h={PKT.h}
            tone="macro"
            label={label(p)}
            enterFrom={enterFrom(p)}
            exitTo={{ x: p.dir === 'out' ? 1.5 : -1.5, y: 0, z: 0.5 }}
          />
        ))}
      </AnimatePresence>

      {STAGES.map((s, i) => (
        <IsoBlock
          key={`stage-${s.id}`}
          at={{ x: 0.3 + i * 2.9, y: 5.4, z: 0 }}
          w={2.7}
          d={1}
          h={stages[s.id] === 'now' ? 0.4 : 0.22}
          tone={stageTone(stages[s.id])}
          label={stages[s.id] === 'skip' ? (s.skip ?? s.label) : s.label}
          labelOn="top"
          active={stages[s.id] === 'now'}
        />
      ))}
    </svg>
  )
}
