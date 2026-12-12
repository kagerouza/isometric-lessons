import { AnimatePresence, motion } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, IsoRing, viewBoxFor, type Point3, type ShadeName } from '../../../iso'
import type { Packet, Row, RowId, Step } from './steps'

/*
 * Floor plan (world units), 12 × 7. Client on the left, server on the right, one network lane per TCP connection.
 *
 *   client pad      x 0.3..2.7,  y 0.3..5.0   the agent block (fresh / pool)
 *   lanes           x 2.9..9.1,  rows at y 0.5 / 2.0 / 3.5 (d 1.1)   one per connection; closed ones fade
 *     conn label    a flat plate along the back of the lane
 *     packets       near the client x 3.2, mid 4.4, near the server 6.8 (w 2.0); a lost packet's ring sits
 *                   just past its right end, so it never covers the label
 *   server pad      x 9.3..11.7, y 0.3..5.0
 *   handshakes      x 0.3..4.3,  y 5.6..6.6   the server's connection count
 */
const COLS = 12
const ROWS = 7
const PKT = { w: 2.0, d: 0.7, h: 0.4 }
const ROW_Y: Record<RowId, number> = { 1: 0.5, 2: 2.0, 3: 3.5 }
const AT_X: Record<Packet['at'], number> = { client: 3.2, lane: 4.4, server: 6.8 }

const rowTone = (r: Row): ShadeName =>
  r.state === 'opening' ? 'stack' : r.state === 'open' ? 'micro' : r.state === 'idle' ? 'macro' : 'neutral'
const pktTone = (p: Packet): ShadeName => (p.lost ? 'webapi' : p.waiting ? 'neutral' : 'macro')

export function Scene({ step }: { step: Step }) {
  const { rows, packets, agent, focus, handshakes } = step
  const label = (p: Packet) => (p.lost || p.waiting ? p.label : p.dir === 'out' ? `${p.label} →` : `← ${p.label}`)
  const spot = (p: Packet): Point3 => ({ x: AT_X[p.at], y: ROW_Y[p.row] + 0.35, z: 0 })

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2)}
      className="h-auto w-full"
      role="img"
      aria-label={`${rows.length ? rows.map((r) => r.label).join(', ') : 'No connections'}. Handshakes: ${handshakes}.${
        packets.length ? ` In flight: ${packets.map((p) => p.label).join(', ')}.` : ''
      }`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={0.3} y={0.3} w={2.4} d={4.7} tone="neutral" label="client" active={focus === 'client'} />
      <IsoPad x={9.3} y={0.3} w={2.4} d={4.7} tone="neutral" label="server" active={focus === 'server'} />

      <AnimatePresence>
        {rows.map((r) => (
          <motion.g
            key={`row-${r.id}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: r.state === 'closed' ? 0.4 : 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
          >
            <IsoPad x={2.9} y={ROW_Y[r.id]} w={6.2} d={1.1} tone="macro" active={r.state !== 'closed'} />
            <IsoBlock
              at={{ x: 2.9, y: ROW_Y[r.id] - 0.05, z: 0 }}
              w={6.2}
              d={0.3}
              h={0.12}
              tone={rowTone(r)}
              label={r.label}
              labelOn="top"
              active={r.state === 'opening'}
            />
          </motion.g>
        ))}
      </AnimatePresence>

      <IsoBlock
        at={{ x: 0.45, y: 1.9, z: 0 }}
        w={2.1}
        d={1.5}
        h={0.9}
        tone={focus === 'client' ? 'stack' : 'neutral'}
        label={agent === 'pool' ? 'pool agent' : agent === 'fresh' ? 'fresh agent' : 'client'}
        active={focus === 'client'}
      />
      <IsoBlock
        at={{ x: 9.45, y: 1.9, z: 0 }}
        w={2.1}
        d={1.5}
        h={0.9}
        tone={focus === 'server' ? 'stack' : 'neutral'}
        label="server"
        active={focus === 'server'}
      />

      <AnimatePresence>
        {packets.map((p) => (
          <IsoBlock
            key={`pkt-${p.id}`}
            at={spot(p)}
            w={PKT.w}
            d={PKT.d}
            h={PKT.h}
            tone={pktTone(p)}
            label={label(p)}
            enterFrom={p.dir === 'out' ? { x: -3, y: 0, z: 0 } : { x: 3, y: 0, z: 0 }}
            exitTo={{ x: p.dir === 'out' ? 1.5 : -1.5, y: 0, z: 0.5 }}
          />
        ))}
      </AnimatePresence>
      {packets
        .filter((p) => p.lost)
        .map((p) => (
          <IsoRing key={`ring-${p.id}`} cx={AT_X[p.at] + PKT.w + 0.5} cy={ROW_Y[p.row] + 0.7} r={0.35} spinning={false} tone="alert" />
        ))}

      <IsoBlock at={{ x: 0.3, y: 5.6, z: 0 }} w={4} d={1} h={0.25} tone="neutral" label={`handshakes: ${handshakes}`} labelOn="top" />
    </svg>
  )
}
