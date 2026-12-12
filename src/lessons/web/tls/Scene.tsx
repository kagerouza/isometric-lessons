import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, IsoRing, viewBoxFor, type ShadeName } from '../../../iso'
import type { Msg, Step, Where } from './steps'

/*
 * Floor plan (world units), 12 × 8. Client on the left, server on the right, the connection between them.
 *
 *   client pad    x 0.3..3.9,  y 0.3..4.9   messages it has received, its session keys (or a rejection ring) at the front
 *   connection    x 4.2..7.8,  y 0.3..4.9   messages in flight, one flight per step
 *   server pad    x 8.1..11.7, y 0.3..4.9   certificate and private key, its session keys at the front
 *   trust store   x 0.3..3.9,  y 5.6..7.6   what the client trusts (thin plates)
 *
 * Message blocks keep their id, so the server's flight slides from the connection onto the client.
 */
const COLS = 12
const ROWS = 8
const X: Record<Where, number> = { client: 0.6, lane: 4.4, server: 8.4 }
const MSG = { w: 3.0, d: 0.8, h: 0.3 }
const KEYS_Y = 3.55

export function Scene({ step }: { step: Step }) {
  const { msgs, trust, keys, serving, focus, rejected, verified } = step

  const msgTone = (m: Msg): ShadeName => {
    if (focus.includes(m.id) && !(m.id === 'crt' && (rejected || verified))) return 'stack'
    if (m.id === 'crt' && rejected) return 'webapi'
    if (m.at === 'client' && verified) return 'micro'
    if (m.at === 'lane') return 'macro'
    return 'neutral'
  }
  const placed = msgs.map((m, i) => ({ m, x: X[m.at], y: 0.6 + i * 1.0 }))

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 1.6)}
      className="h-auto w-full"
      role="img"
      aria-label={`${msgs.length ? `Messages: ${msgs.map((m) => `${m.label} at ${m.at}`).join(', ')}. ` : ''}Client trusts ${trust.join(
        ' and ',
      )}.${rejected ? ' The certificate is rejected.' : ''}${verified ? ' The certificate is verified.' : ''}`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={0.3} y={0.3} w={3.6} d={4.6} tone="neutral" label="client" active={msgs.some((m) => m.at === 'client')} />
      <IsoPad x={4.2} y={0.3} w={3.6} d={4.6} tone="macro" label="tcp connection" active={msgs.some((m) => m.at === 'lane')} />
      <IsoPad x={8.1} y={0.3} w={3.6} d={4.6} tone="neutral" label="server" active={serving} />
      <IsoPad x={0.3} y={5.6} w={3.6} d={2.0} tone="neutral" label="client trusts" active={focus.includes('trust-ca')} />

      <IsoBlock
        key="cert"
        at={{ x: 8.4, y: 0.6, z: 0 }}
        w={3.0}
        d={0.8}
        h={0.3}
        labelOn="top"
        tone={focus.includes('cert') ? 'stack' : 'neutral'}
        label="cert localhost"
        active={focus.includes('cert')}
      />
      <IsoBlock key="key" at={{ x: 8.4, y: 1.75, z: 0 }} w={3.0} d={0.8} h={0.3} labelOn="top" tone="neutral" label="private key" />

      <AnimatePresence>
        {trust.map((t, i) => (
          <IsoBlock
            key={`trust-${t}`}
            at={{ x: 0.5, y: 5.85 + i * 0.75, z: 0 }}
            w={3.2}
            d={0.55}
            h={0.16}
            tone={t.startsWith('ca:') ? (focus.includes('trust-ca') ? 'stack' : 'micro') : rejected ? 'webapi' : 'neutral'}
            label={t}
            labelOn="top"
            active={focus.includes('trust-ca') && t.startsWith('ca:')}
          />
        ))}
      </AnimatePresence>

      <AnimatePresence>
        {keys &&
          (['client', 'server'] as const).map((side) => (
            <IsoBlock
              key={`keys-${side}`}
              at={{ x: X[side], y: KEYS_Y, z: 0 }}
              w={3.0}
              d={0.8}
              h={0.3}
              labelOn="top"
              tone="micro"
              label="session keys"
              active={focus.includes('keys')}
            />
          ))}
      </AnimatePresence>

      {rejected && <IsoRing cx={2.1} cy={4.25} r={0.45} spinning={false} tone="alert" />}

      <AnimatePresence>
        {placed.map(({ m, x, y }) => (
          <IsoBlock
            key={`msg-${m.id}`}
            at={{ x, y, z: 0 }}
            w={MSG.w}
            d={MSG.d}
            h={MSG.h}
            tone={msgTone(m)}
            label={m.label}
            labelOn="top"
            active={focus.includes(m.id)}
            enterFrom={{ x: m.id === 'ch' || m.id === 'cfin' ? -3 : 3, y: 0, z: 0.6 }}
            exitTo={{ x: 0, y: 0, z: 1 }}
          />
        ))}
      </AnimatePresence>

    </svg>
  )
}
