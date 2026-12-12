import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, viewBoxFor, type ShadeName } from '../../../iso'
import type { CookieId, Step } from './steps'

/*
 * Floor plan (world units), 12 × 8. Browser on the left, server on the right, the network lane between them.
 *
 *   browser pad    x 0.3..4.3,  y 0.3..7.7
 *     page         x 0.6..4.0,  y 0.7..1.8   what the page is doing
 *     cookie jar   x 0.6..4.0,  y 2.6..6.6   one plate per cookie, y 2.9 + i × 0.95
 *   network lane   x 4.6..7.4,  y 0.3..7.7
 *     requests     x 4.7..7.3,  y 1.0..2.0   fly in from the browser, out into the server
 *     responses    x 4.7..7.3,  y 4.6..5.6   fly in from the server, out into the browser
 *   server pad     x 7.7..11.7, y 0.3..7.7
 *     server       x 8.0..11.4, y 0.7..1.8
 *     received     x 8.0..11.4, y 2.9 + i × 0.95   the Cookie header it last got, one plate per cookie
 */
const COLS = 12
const ROWS = 8

const LABEL: Record<CookieId, string> = {
  theme: 'theme=dark',
  sid: 'sid=42 HttpOnly',
  csrf: 'csrf=x9 /api',
  pref: 'pref=1 Secure',
}
const ORDER: CookieId[] = ['theme', 'sid', 'csrf', 'pref']

export function Scene({ step }: { step: Step }) {
  const { jar, focus, shown, reader, call, msg, received = [] } = step
  const tone = (id: CookieId): ShadeName => {
    if (id === focus) return 'stack'
    if (reader) return shown?.includes(id) ? 'micro' : 'neutral'
    return 'macro'
  }

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.4)}
      className="h-auto w-full"
      role="img"
      aria-label={`Cookie jar: ${jar.join(', ') || 'empty'}.${
        shown ? ` ${reader === 'js' ? 'document.cookie shows' : 'The request carries'} ${shown.join(', ')}.` : ''
      }${received.length ? ` Server received ${received.join(', ')}.` : ''}`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={0.3} y={0.3} w={4} d={7.4} tone="neutral" label="browser · localhost" active={!!reader} />
      <IsoPad x={4.6} y={0.3} w={2.8} d={7.4} tone="macro" label="network" active={!!msg} />
      <IsoPad x={7.7} y={0.3} w={4} d={7.4} tone="neutral" label="server" active={msg?.dir === 'up'} />
      <IsoPad x={0.6} y={2.6} w={3.4} d={4.0} tone="macro" label="cookie jar" active={!!focus || !!reader} />

      <IsoBlock key="page" at={{ x: 0.6, y: 0.7, z: 0 }} w={3.4} d={1.1} h={0.55} tone={reader ? 'stack' : 'neutral'} label={call} active={!!reader} />
      <IsoBlock key="server" at={{ x: 8.0, y: 0.7, z: 0 }} w={3.4} d={1.1} h={0.7} tone={msg?.dir === 'up' ? 'stack' : 'neutral'} label="server" />

      <AnimatePresence>
        {ORDER.filter((id) => jar.includes(id)).map((id) => (
          <IsoBlock
            key={`jar-${id}`}
            at={{ x: 0.7, y: 2.9 + ORDER.indexOf(id) * 0.95, z: 0 }}
            w={3.2}
            d={0.75}
            h={0.22}
            tone={tone(id)}
            label={LABEL[id]}
            labelOn="top"
            active={id === focus}
            enterFrom={{ x: 4.5, y: 0, z: 0.4 }}
            exitTo={{ x: 0, y: 0, z: 1.5 }}
          />
        ))}
      </AnimatePresence>

      <AnimatePresence>
        {received.map((id, i) => (
          <IsoBlock
            key={`rcv-${id}-${received.join('')}`}
            at={{ x: 8.0, y: 2.9 + i * 0.95, z: 0 }}
            w={3.0}
            d={0.75}
            h={0.22}
            tone="micro"
            label={LABEL[id].split(' ')[0]}
            labelOn="top"
            enterFrom={{ x: -3.6, y: 0, z: 0.4 }}
          />
        ))}
      </AnimatePresence>

      <AnimatePresence>
        {msg && (
          <IsoBlock
            key={`msg-${msg.id}`}
            at={{ x: 4.7, y: msg.dir === 'up' ? 1.0 : 4.6, z: 0 }}
            w={2.6}
            d={1.0}
            h={0.45}
            tone={msg.dir === 'up' ? 'stack' : 'macro'}
            label={msg.label}
            enterFrom={{ x: msg.dir === 'up' ? -3.6 : 3.6, y: 0, z: 0 }}
            exitTo={{ x: msg.dir === 'up' ? 3.6 : -3.6, y: 0, z: 0 }}
          />
        )}
      </AnimatePresence>
    </svg>
  )
}
