import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, IsoRing, viewBoxFor, type ShadeName } from '../../../iso'
import type { Msg, Step } from './steps'

/*
 * Floor plan (world units), 12 × 8. The page's origin on the left, the API's origin on the right, the network lane
 * between them.
 *
 *   localhost pad   x 0.3..4.3,  y 0.3..7.7   the page's origin
 *     page          x 0.6..4.0,  y 0.7..1.8   what the page is doing
 *     CORS check    x 0.6..4.0,  y 4.4..5.6   where responses arrive; the browser decides here
 *   network lane    x 4.6..7.4,  y 0.3..7.7
 *     requests      x 4.8..7.2,  y 1.0..2.0   fly in from the page, out into the server
 *     responses     x 4.8..7.2,  y 4.6..5.6   fly in from the server, out into the check
 *   127.0.0.1 pad   x 7.7..11.7, y 0.3..7.7   the API's origin
 *     server        x 8.0..11.4, y 0.7..1.8
 *     log           x 8.0..11.4, y 2.6 + i × 1.05   one plate per request received
 */
const COLS = 12
const ROWS = 8

const msgTone = (m: Msg): ShadeName =>
  m.dir === 'up' ? 'stack' : m.verdict === 'blocked' ? 'webapi' : m.verdict === 'allowed' ? 'micro' : 'macro'

export function Scene({ step }: { step: Step }) {
  const { call, msgs, log, gate, focus } = step
  const gateTone: ShadeName = gate === 'blocked' ? 'webapi' : gate === 'allowed' ? 'micro' : 'neutral'
  const gateLabel = gate === 'blocked' ? 'blocked: no ACAO' : gate === 'allowed' ? 'allowed: read' : 'CORS check'

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.4)}
      className="h-auto w-full"
      role="img"
      aria-label={`Page on localhost: ${call}. ${
        msgs.length ? `On the network: ${msgs.map((m) => m.label).join(', ')}. ` : ''
      }${gate ? `The browser ${gate === 'blocked' ? 'blocks' : 'allows'} reading the response. ` : ''}Server on 127.0.0.1 received ${
        log.length
      } request(s).`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={0.3} y={0.3} w={4} d={7.4} tone="neutral" label="localhost · page" active={focus === 'page' || focus === 'gate'} />
      <IsoPad x={4.6} y={0.3} w={2.8} d={7.4} tone="macro" label="network" active={msgs.length > 0} />
      <IsoPad x={7.7} y={0.3} w={4} d={7.4} tone="neutral" label="127.0.0.1 · api" active={focus === 'server'} />

      <IsoBlock key="page" at={{ x: 0.6, y: 0.7, z: 0 }} w={3.4} d={1.1} h={0.55} tone={focus === 'page' ? 'stack' : 'neutral'} label={call} active={focus === 'page'} />
      <IsoBlock key="server" at={{ x: 8.0, y: 0.7, z: 0 }} w={3.4} d={1.1} h={0.7} tone={focus === 'server' ? 'stack' : 'neutral'} label="server" active={focus === 'server'} />
      <IsoBlock key="gate" at={{ x: 0.6, y: 4.4, z: 0 }} w={3.4} d={1.2} h={0.35} tone={gateTone} label={gateLabel} labelOn="top" active={focus === 'gate'} />
      {gate === 'blocked' && <IsoRing cx={4.3} cy={5.0} r={0.5} spinning={false} tone="alert" />}

      <AnimatePresence>
        {log.map((entry, i) => (
          <IsoBlock
            key={`log-${entry}`}
            at={{ x: 8.0, y: 2.6 + i * 1.05, z: 0 }}
            w={3.4}
            d={0.85}
            h={0.2}
            tone={i === log.length - 1 && focus === 'server' ? 'stack' : 'macro'}
            label={`${i + 1} · ${entry}`}
            labelOn="top"
            enterFrom={{ x: -3, y: 0, z: 0.5 }}
          />
        ))}
      </AnimatePresence>

      <AnimatePresence>
        {msgs.map((m) => (
          <IsoBlock
            key={`msg-${m.id}`}
            at={{ x: 4.7, y: m.dir === 'up' ? 1.0 : 4.6, z: 0 }}
            w={2.6}
            d={1.0}
            h={0.45}
            tone={msgTone(m)}
            label={m.label}
            enterFrom={{ x: m.dir === 'up' ? -3.6 : 3.6, y: 0, z: 0 }}
            exitTo={{ x: m.dir === 'up' ? 3.6 : -3.6, y: 0, z: 0 }}
          />
        ))}
      </AnimatePresence>
    </svg>
  )
}
