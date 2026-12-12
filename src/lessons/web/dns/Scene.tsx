import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, IsoRing, viewBoxFor, type Point3, type ShadeName } from '../../../iso'
import type { Packet, Step } from './steps'

/*
 * Floor plan (world units), 12 × 7. Client (the Resolver and its cache) on the left, the DNS server on the right,
 * UDP as a lane between them.
 *
 *   client pad     x 0.3..3.0,  y 0.3..4.8
 *     cache        x 0.5..2.8,  y 0.6..1.5   one plate per cached name (TTL 300 s, said in the captions)
 *     client       x 0.5..2.8,  y 3.0..4.4
 *   udp lane       x 3.2..8.8,  y 3.0..4.2   packets: near the client x 3.4, mid 4.9, near the server 6.2
 *   server pad     x 9.0..11.7, y 0.3..4.8
 *     zone         x 9.2..11.5, y 0.6 / 1.5  "shop.test" and "→ 10.0.0.7"
 *     server       x 9.2..11.5, y 3.0..4.4   a missing name rings the floor between the zone and the server
 *   asked          x 0.3..4.3,  y 5.5..6.5   how many queries reached the server
 */
const COLS = 12
const ROWS = 7
const PKT = { w: 2.5, d: 0.8, h: 0.4 }

const SPOT: Record<Packet['at'], Point3> = {
  client: { x: 3.4, y: 3.2, z: 0 },
  lane: { x: 4.9, y: 3.2, z: 0 },
  server: { x: 6.2, y: 3.2, z: 0 },
}

export function Scene({ step }: { step: Step }) {
  const { packets, focus, cache, hit, zone, asked } = step
  const boxTone = (id: 'client' | 'server'): ShadeName => (focus === id ? 'stack' : 'neutral')
  const zoneTone: ShadeName = zone === 'found' ? 'micro' : 'macro'
  const label = (p: Packet) => (p.dir === 'out' ? `${p.label} →` : `← ${p.label}`)

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Cache: ${cache.length ? cache.join(', ') : 'empty'}. Server asked ${asked} times.${
        packets.length ? ` In flight: ${packets.map((p) => p.label).join(', ')}.` : ''
      }`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={0.3} y={0.3} w={2.7} d={4.5} tone="neutral" label="client" active={focus === 'client'} />
      <IsoPad x={3.2} y={3.0} w={5.6} d={1.2} tone="macro" label="udp" active={packets.length > 0} />
      <IsoPad x={9.0} y={0.3} w={2.7} d={4.5} tone="neutral" label="dns server" active={focus === 'server'} />

      <AnimatePresence>
        {cache.map((name, i) => (
          <IsoBlock
            key={`cache-${name}`}
            at={{ x: 0.5, y: 0.6 + i * 1.0, z: 0 }}
            w={2.3}
            d={0.85}
            h={0.25}
            tone={name === hit ? 'micro' : 'macro'}
            label={name}
            labelOn="top"
            active={name === hit}
            enterFrom={{ x: 0, y: 2.4, z: 0.5 }}
          />
        ))}
      </AnimatePresence>

      <IsoBlock at={{ x: 9.2, y: 0.6, z: 0 }} w={2.3} d={0.8} h={0.25} tone={zoneTone} label="shop.test" labelOn="top" active={zone === 'found'} />
      <IsoBlock at={{ x: 9.2, y: 1.5, z: 0 }} w={2.3} d={0.8} h={0.25} tone={zoneTone} label="→ 10.0.0.7" labelOn="top" />

      <IsoBlock at={{ x: 0.5, y: 3.0, z: 0 }} w={2.3} d={1.4} h={0.8} tone={boxTone('client')} label="client" active={focus === 'client'} />
      <IsoBlock at={{ x: 9.2, y: 3.0, z: 0 }} w={2.3} d={1.4} h={0.8} tone={boxTone('server')} label="server" active={focus === 'server'} />

      {zone === 'missing' && <IsoRing cx={10.35} cy={2.55} r={0.4} spinning={false} tone="alert" />}

      <AnimatePresence>
        {packets.map((p) => (
          <IsoBlock
            key={`pkt-${p.id}`}
            at={SPOT[p.at]}
            w={PKT.w}
            d={PKT.d}
            h={PKT.h}
            tone={p.bad ? 'webapi' : 'macro'}
            label={label(p)}
            enterFrom={p.dir === 'out' ? { x: -2.8, y: 0, z: 0 } : { x: 2.8, y: 0, z: 0 }}
            exitTo={{ x: p.dir === 'out' ? 1.5 : -1.5, y: 0, z: 0.5 }}
          />
        ))}
      </AnimatePresence>

      <IsoBlock at={{ x: 0.3, y: 5.5, z: 0 }} w={4} d={1} h={0.25} tone="neutral" label={`server asked: ${asked}`} labelOn="top" />
    </svg>
  )
}
