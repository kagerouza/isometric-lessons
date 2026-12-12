import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, IsoRing, viewBoxFor, type ShadeName } from '../../../iso'
import type { Conn, Link, Step } from './steps'

/*
 * Floor plan (world units), 12 × 9. Three pads step (+3.8, −2.6) so they read nearly level on screen: the app's pool
 * on the left, the open connections in the middle, the server on the right.
 *
 *   pool          x 0.3..3.7   y 5.2..8.2   queries waiting for a connection, and the pool's counters in front
 *   connections   x 4.1..7.3   y 2.6..6.6   one plate per open connection; the statement arriving this step in front
 *   server        x 7.9..11.1  y 0.0..3.0   one backend process per connection, and table log's row count
 */
const COLS = 12
const ROWS = 9
const POOL = { x: 0.3, y: 5.2 }
const LINKS = { x: 4.1, y: 2.6 }
const SERVER = { x: 7.9, y: 0 }
const CONNS: Conn[] = [1, 2]

const TONE: Record<Link['state'], ShadeName> = { idle: 'neutral', busy: 'stack', tx: 'webapi', held: 'macro' }

export function Scene({ step }: { step: Step }) {
  const { conns, waiting, rows, pending, stmt, lost } = step
  const open = CONNS.filter((c) => conns[c])

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Pool: ${open.length} open, ${waiting.length} waiting. ${open
        .map((c) => `Connection ${c}: ${conns[c]?.label ?? conns[c]?.state}`)
        .join('. ')}${rows !== undefined ? `. Table log: ${rows} rows${pending ? ', uncommitted' : ''}` : ''}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={SERVER.x} y={SERVER.y} w={3.2} d={3} tone="micro" label="server" />
      <IsoPad x={LINKS.x} y={LINKS.y} w={3.2} d={4} tone="macro" label="connections" active={open.length > 0} />
      <IsoPad x={POOL.x} y={POOL.y} w={3.4} d={3} tone="neutral" label="app · pool max 2" active={waiting.length > 0} />

      {/* Server, at the back. */}
      <AnimatePresence>
        {open.map((c, i) => (
          <IsoBlock
            key={`backend-${c}`}
            at={{ x: SERVER.x + 0.2, y: SERVER.y + 0.25 + i * 0.85, z: 0 }}
            w={2.8}
            d={0.7}
            h={0.2}
            tone={TONE[conns[c]!.state]}
            label={`backend ${c}`}
            labelOn="top"
            enterFrom={{ x: 0, y: 0, z: 1.2 }}
            exitTo={{ x: 0, y: 0, z: 1.2 }}
          />
        ))}
      </AnimatePresence>
      <AnimatePresence>
        {rows !== undefined && (
          <IsoBlock
            key={`log-${rows}-${pending ? 'p' : 'c'}`}
            at={{ x: SERVER.x + 0.2, y: SERVER.y + 2.1, z: 0 }}
            w={2.8}
            d={0.7}
            h={0.2}
            tone={lost ? 'webapi' : pending ? 'macro' : 'micro'}
            label={pending ? `log: ${rows} in tx` : `log: ${rows} rows`}
            labelOn="top"
            enterFrom={{ x: 0, y: 0, z: 1 }}
            exitTo={{ x: 0, y: 0, z: 1 }}
          />
        )}
      </AnimatePresence>
      {lost && <IsoRing cx={SERVER.x + 1.6} cy={SERVER.y + 2.45} r={1.1} spinning={false} tone="alert" />}

      {/* Connections, in the middle. */}
      <AnimatePresence>
        {open.map((c, i) => (
          <IsoBlock
            key={`conn-${c}`}
            at={{ x: LINKS.x + 0.2, y: LINKS.y + 0.3 + i * 1.1, z: 0 }}
            w={2.8}
            d={0.85}
            h={0.2}
            tone={TONE[conns[c]!.state]}
            label={`${c}: ${conns[c]!.label ?? 'idle'}`}
            labelOn="top"
            active={conns[c]!.state === 'busy'}
            enterFrom={{ x: 3.8, y: -2.6, z: 0.6 }}
            exitTo={{ x: 0, y: 0, z: 1 }}
          />
        ))}
      </AnimatePresence>
      <AnimatePresence>
        {stmt && (
          <IsoBlock
            key={stmt.id}
            at={{ x: LINKS.x + 0.2, y: LINKS.y + 3, z: 0 }}
            w={2.8}
            d={0.8}
            h={0.2}
            tone="stack"
            label={stmt.label}
            labelOn="top"
            enterFrom={{ x: -3.8, y: 2.6, z: 0.6 }}
            exitTo={{ x: 3.8, y: -2.6, z: 0.6 }}
          />
        )}
      </AnimatePresence>

      {/* The pool, furthest forward. */}
      <AnimatePresence>
        {waiting.map((q, i) => (
          <IsoBlock
            key={`wait-${q}`}
            at={{ x: POOL.x + 0.3, y: POOL.y + 0.2 + i * 0.62, z: 0 }}
            w={2.8}
            d={0.5}
            h={0.2}
            tone="webapi"
            label={`${q} waits`}
            labelOn="top"
            enterFrom={{ x: 0, y: 0, z: 1 }}
            exitTo={{ x: 3.8, y: -2.6, z: 0.4 }}
          />
        ))}
      </AnimatePresence>
      <IsoBlock
        at={{ x: POOL.x + 0.3, y: POOL.y + 2.3, z: 0 }}
        w={2.8}
        d={0.55}
        h={0.15}
        tone="neutral"
        label={`${open.length} open, ${waiting.length} wait`}
        labelOn="top"
      />
    </svg>
  )
}
