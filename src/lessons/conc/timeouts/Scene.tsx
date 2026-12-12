import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, IsoRing, viewBoxFor, type ShadeName } from '../../../iso'
import type { Client, Step } from './steps'

/*
 * Floor plan (world units), 12 × 9. Three pads step (+3.8, −2.6) so they read nearly level on screen: the client on
 * the left, the server in the middle, the charges it made on the right (the PostgreSQL course's session layout).
 *
 *   client   x 0.3..3.5   y 5.2..8.2   what it learned (block) + its state (plate)
 *   server   x 4.1..7.3   y 2.6..6.6   the clock (back), the payment work, the message arriving (front)
 *   charges  x 7.9..11.1  y 0.0..3.0   one plate per card charge
 */
const COLS = 12
const ROWS = 9
const PAD = {
  client: { x: 0.3, y: 5.2 },
  server: { x: 4.1, y: 2.6 },
  charges: { x: 7.9, y: 0 },
}

const STATE: Record<Client['state'], { tone: ShadeName; label: string }> = {
  idle: { tone: 'neutral', label: 'idle' },
  waiting: { tone: 'macro', label: 'spinner on' },
  gaveUp: { tone: 'webapi', label: 'gave up' },
  done: { tone: 'micro', label: 'spinner off' },
}

const WORK: Record<NonNullable<Step['work']>, { tone: ShadeName; label: string }> = {
  running: { tone: 'stack', label: 'charging…' },
  charged: { tone: 'webapi', label: 'charged' },
  stopped: { tone: 'neutral', label: 'stopped' },
}

export function Scene({ step }: { step: Step }) {
  const { path, clock, client, work, msg, charges, lost } = step
  const c = PAD.client
  const s = PAD.server
  const b = PAD.charges

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.2)}
      className="h-auto w-full"
      role="img"
      aria-label={`${path}, ${clock}. Client: ${STATE[client.state].label}${
        client.knows ? `, learned ${client.knows}` : ''
      }. Server work: ${work ? WORK[work].label : 'none'}. Charges: ${charges.length}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={c.x} y={c.y} w={3.2} d={3} tone="macro" label="client" active={client.state !== 'idle'} />
      <IsoPad x={s.x} y={s.y} w={3.2} d={4} tone="stack" label={`server ${path}`} active={!!work} />
      <IsoPad x={b.x} y={b.y} w={3.2} d={3} tone="micro" label="charges" active={charges.length > 0} />

      {/* Back to front: the charges, the server, then the client, whose plates sit furthest forward. */}
      <AnimatePresence>
        {charges.map((ch, i) => (
          <IsoBlock
            key={ch.id}
            at={{ x: b.x + 0.2, y: b.y + 0.3 + i * 0.95, z: 0 }}
            w={2.8}
            d={0.8}
            h={0.45}
            tone="webapi"
            label={ch.label}
            labelOn="top"
            active={lost}
            enterFrom={{ x: -3.8, y: 2.6, z: 0.8 }}
            exitTo={{ x: 0, y: 0, z: 1 }}
          />
        ))}
      </AnimatePresence>
      {lost && <IsoRing cx={b.x + 1.6} cy={b.y + 0.7} r={1.4} spinning={false} tone="alert" />}

      <IsoBlock
        at={{ x: s.x + 0.2, y: s.y + 0.2, z: 0 }}
        w={2.8}
        d={0.7}
        h={0.2}
        tone="macro"
        label={clock}
        labelOn="top"
      />

      <AnimatePresence>
        {work && (
          <IsoBlock
            key={`work-${path}`}
            at={{ x: s.x + 0.4, y: s.y + 1.3, z: 0 }}
            w={2.4}
            d={1.2}
            h={0.6}
            tone={WORK[work].tone}
            label={WORK[work].label}
            active={work === 'running'}
            enterFrom={{ x: 0, y: 1.5, z: 1 }}
            exitTo={{ x: 0, y: 0, z: 1 }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {msg && (
          <IsoBlock
            key={msg.id}
            at={{ x: s.x + 0.2, y: s.y + 3, z: 0 }}
            w={2.8}
            d={0.8}
            h={0.2}
            tone="stack"
            label={msg.label}
            labelOn="top"
            enterFrom={{ x: -3.8, y: 2.6, z: 0.6 }}
            exitTo={{ x: 0, y: -1, z: 0.6 }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {client.knows && (
          <IsoBlock
            key={`client-knows-${client.knows}-${path}`}
            at={{ x: c.x + 0.4, y: c.y + 0.3, z: 0 }}
            w={2.4}
            d={1.2}
            h={0.6}
            tone="webapi"
            label={client.knows}
            enterFrom={{ x: 0, y: 0, z: 1.2 }}
            exitTo={{ x: 0, y: 0, z: 1 }}
          />
        )}
      </AnimatePresence>
      <IsoBlock
        at={{ x: c.x + 0.2, y: c.y + 1.9, z: 0 }}
        w={2.8}
        d={0.8}
        h={0.2}
        tone={STATE[client.state].tone}
        label={STATE[client.state].label}
        labelOn="top"
        active={client.state === 'waiting' || client.state === 'gaveUp'}
      />
    </svg>
  )
}
