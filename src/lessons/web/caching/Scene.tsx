import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, viewBoxFor, type ShadeName } from '../../../iso'
import type { Step } from './steps'

/*
 * Floor plan (world units), 12 × 8. Browser on the left, server on the right, the network lane between them.
 *
 *   browser pad    x 0.3..4.3,  y 0.3..7.7
 *     page         x 0.6..4.0,  y 0.7..1.8   what the page is doing
 *     http cache   x 0.6..4.0,  y 3.0..6.2   one entry plate
 *   network lane   x 4.6..7.4,  y 0.3..7.7
 *     requests     x 4.7..7.3,  y 1.0..2.0   fly in from the browser, out into the server
 *     responses    x 4.7..7.3,  y 4.6..5.6   fly in from the server, out into the browser
 *   server pad     x 7.7..11.7, y 0.3..7.7
 *     server       x 8.0..11.4, y 0.7..1.8
 *     log          x 8.0..11.4, y 2.6 + i × 1.05   one plate per request received
 */
const COLS = 12
const ROWS = 8
const MSG = { w: 2.6, d: 1.0, h: 0.45 }

export function Scene({ step }: { step: Step }) {
  const { call, cache, msgs, log, focus } = step
  const cacheTone: ShadeName = !cache ? 'neutral' : cache.state === 'hit' ? 'micro' : cache.state === 'check' ? 'stack' : 'macro'

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.4)}
      className="h-auto w-full"
      role="img"
      aria-label={`Page: ${call}. Cache: ${cache ? cache.label : 'empty'}. ${
        msgs.length ? `On the network: ${msgs.map((m) => m.label).join(', ')}. ` : ''
      }Server has received ${log.length} request(s).`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={0.3} y={0.3} w={4} d={7.4} tone="neutral" label="browser" active={focus === 'page' || focus === 'cache'} />
      <IsoPad x={4.6} y={0.3} w={2.8} d={7.4} tone="macro" label="network" active={msgs.length > 0} />
      <IsoPad x={7.7} y={0.3} w={4} d={7.4} tone="neutral" label="server" active={focus === 'server'} />
      <IsoPad x={0.6} y={3.0} w={3.4} d={3.2} tone="macro" label="http cache" active={focus === 'cache'} />

      <IsoBlock key="page" at={{ x: 0.6, y: 0.7, z: 0 }} w={3.4} d={1.1} h={0.55} tone={focus === 'page' ? 'stack' : 'neutral'} label={call} active={focus === 'page'} />
      <IsoBlock key="server" at={{ x: 8.0, y: 0.7, z: 0 }} w={3.4} d={1.1} h={0.7} tone={focus === 'server' ? 'stack' : 'neutral'} label="server" active={focus === 'server'} />

      <AnimatePresence>
        {cache && (
          <IsoBlock
            key="cache-entry"
            at={{ x: 0.7, y: 3.5, z: 0 }}
            w={3.2}
            d={1.2}
            h={0.4}
            tone={cacheTone}
            label={cache.state === 'hit' ? 'hit · body #1' : cache.state === 'check' ? 'check · v1?' : cache.label}
            labelOn="top"
            active={cache.state !== 'stored'}
            enterFrom={{ x: 4, y: 1.2, z: 0.5 }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {log.map((entry, i) => (
          <IsoBlock
            key={`log-${entry}`}
            at={{ x: 8.0, y: 2.6 + i * 1.05, z: 0 }}
            w={3.4}
            d={0.85}
            h={0.2}
            tone={i === log.length - 1 && focus === 'server' ? 'stack' : 'macro'}
            label={entry}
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
            w={MSG.w}
            d={MSG.d}
            h={MSG.h}
            tone={m.dir === 'up' ? 'stack' : m.label.startsWith('304') ? 'micro' : 'macro'}
            label={m.label}
            enterFrom={{ x: m.dir === 'up' ? -3.6 : 3.6, y: 0, z: 0 }}
            exitTo={{ x: m.dir === 'up' ? 3.6 : -3.6, y: 0, z: 0 }}
          />
        ))}
      </AnimatePresence>
    </svg>
  )
}
