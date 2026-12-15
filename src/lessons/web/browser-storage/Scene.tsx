import { AnimatePresence } from 'motion/react'
import { IsoArrow, IsoBlock, IsoGrid, IsoPad, IsoRing, shades, viewBoxFor, type ShadeName } from '../../../iso'
import type { Cookie, Step } from './steps'

/*
 * Floor plan (world units), 13 × 8. The browser on the left with its windows at the back and three stores in front,
 * the network lane in the middle, the server on the right.
 *
 *   browser pad        x 0.3..7.4,  y 0.3..7.7
 *     this window      x 0.6..3.4,  y 0.6..1.6
 *     iframe (tab 2)   x 3.9..7.1,  y 0.6..1.6
 *     localStorage     x 0.5..7.2,  y 2.1..3.3   pad; value plate x 0.7..5.3
 *     IndexedDB        x 0.5..7.2,  y 3.9..5.1   pad; value plate x 0.7..5.3
 *     cookie jar       x 0.5..7.2,  y 5.7..7.4   pad; sid x 0.7..4.1, theme x 4.3..7.0
 *   network lane       x 7.7..9.3,  y 0.3..7.7   the request flies at y 6.0
 *   server pad         x 9.6..12.7, y 0.3..7.7
 *     server           x 9.9..12.4, y 0.6..1.6
 *     Cookie received  x 9.9..12.4, y 5.8 / 6.7
 */
const COLS = 13
const ROWS = 8
const PLATE = { d: 0.75, h: 0.22 }

const JAR: Record<Cookie, { x: number; w: number; label: string }> = {
  sid: { x: 0.7, w: 3.4, label: 'sid=42 HttpOnly' },
  theme: { x: 4.3, w: 2.7, label: 'theme=dark' },
}

export function Scene({ step }: { step: Step }) {
  const { focus, ls, idb, event, jar, jsReads, msg, received } = step
  const on = (id: Step['focus'][number]) => focus.includes(id)
  const cookieTone = (c: Cookie): ShadeName => {
    if (jsReads) return c === 'sid' ? 'neutral' : 'stack'
    if (received.includes(c)) return 'micro'
    return 'macro'
  }

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.4)}
      className="h-auto w-full"
      role="img"
      aria-label={`localStorage: ${ls?.label ?? 'empty'}. IndexedDB: ${idb?.label ?? 'not opened'}. Cookies: ${jar.join(
        ', ',
      )}.${event ? ' The storage event reaches the iframe, not the window that wrote.' : ''}${
        received.length ? ` Server received ${received.join(', ')}.` : ''
      }`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={0.3} y={0.3} w={7.1} d={7.4} tone="neutral" label="browser · localhost" />
      <IsoPad x={7.7} y={0.3} w={1.6} d={7.4} tone="macro" label="network" active={!!msg} />
      <IsoPad x={9.6} y={0.3} w={3.1} d={7.4} tone="neutral" label="server" active={on('server')} />

      <IsoPad x={0.5} y={2.1} w={6.7} d={1.2} tone="macro" label="localStorage · sync" active={on('ls')} />
      <IsoPad x={0.5} y={3.9} w={6.7} d={1.2} tone="macro" label="IndexedDB · async" active={on('idb')} />
      <IsoPad x={0.5} y={5.7} w={6.7} d={1.7} tone="macro" label="cookies" active={on('jar')} />

      <IsoBlock
        key="win"
        at={{ x: 0.6, y: 0.6, z: 0 }}
        w={2.8}
        d={1.0}
        h={0.55}
        tone={on('win') ? 'stack' : 'neutral'}
        label="this window"
        active={on('win')}
      />
      <IsoBlock
        key="frame"
        at={{ x: 3.9, y: 0.6, z: 0 }}
        w={3.2}
        d={1.0}
        h={0.55}
        tone={event ? 'micro' : on('frame') ? 'stack' : 'neutral'}
        label="iframe · tab 2"
        active={on('frame')}
      />
      <IsoBlock
        key="server"
        at={{ x: 9.9, y: 0.6, z: 0 }}
        w={2.5}
        d={1.0}
        h={0.7}
        tone={on('server') ? 'stack' : 'neutral'}
        label="server"
      />

      {event && <IsoRing cx={2.0} cy={1.95} r={0.35} spinning={false} tone="alert" />}

      <AnimatePresence>
        {ls && (
          <IsoBlock
            key="ls"
            at={{ x: 0.7, y: 2.3, z: 0 }}
            w={4.6}
            d={PLATE.d}
            h={PLATE.h}
            tone={on('ls') ? 'stack' : ls.tone}
            label={ls.label}
            labelOn="top"
            enterFrom={{ x: 0, y: -1.6, z: 1 }}
          />
        )}
        {idb && (
          <IsoBlock
            key="idb"
            at={{ x: 0.7, y: 4.1, z: 0 }}
            w={4.6}
            d={PLATE.d}
            h={PLATE.h}
            tone={on('idb') && idb.tone === 'macro' ? 'stack' : idb.tone}
            label={idb.label}
            labelOn="top"
            enterFrom={{ x: 0, y: -3.4, z: 1 }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {jar.map((c) => (
          <IsoBlock
            key={`jar-${c}`}
            at={{ x: JAR[c].x, y: 6.1, z: 0 }}
            w={JAR[c].w}
            d={PLATE.d}
            h={PLATE.h}
            tone={cookieTone(c)}
            label={JAR[c].label}
            labelOn="top"
            enterFrom={{ x: 0, y: -5.4, z: 1 }}
          />
        ))}
      </AnimatePresence>

      <AnimatePresence>
        {received.map((c, i) => (
          <IsoBlock
            key={`rcv-${c}`}
            at={{ x: 9.9, y: 5.8 + i * 0.9, z: 0 }}
            w={2.5}
            d={PLATE.d}
            h={PLATE.h}
            tone="micro"
            label={JAR[c].label.split(' ')[0]}
            labelOn="top"
            enterFrom={{ x: -2.4, y: 0, z: 0.4 }}
          />
        ))}
      </AnimatePresence>

      <AnimatePresence>
        {msg && (
          <IsoBlock
            key="msg"
            at={{ x: 7.8, y: 6.0, z: 0 }}
            w={1.4}
            d={0.9}
            h={0.45}
            tone="stack"
            label="GET"
            enterFrom={{ x: -3, y: 0, z: 0 }}
            exitTo={{ x: 2.4, y: 0, z: 0 }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {event && (
          <IsoArrow
            key="event"
            from={{ x: 5.3, y: 2.65, z: PLATE.h }}
            to={{ x: 7.15, y: 1.1, z: 0.3 }}
            color={shades.micro.left}
            arc={1.2}
          />
        )}
      </AnimatePresence>
    </svg>
  )
}
