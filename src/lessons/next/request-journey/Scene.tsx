import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoLink, IsoPad, shades, viewBoxFor, type ShadeName } from '../../../iso'
import type { DomState, NodeId, NodeState, RouteId, Step, Zone } from './steps'

/*
 * Floor plan (world units), 18 × 9. Three zones left to right on the back rows, the network lane on
 * the front row (the request path), so a packet slides along +x between them.
 *
 *   browser pad  x 0.2..5.0,   y 0.2..6.6   url plate y 0.5 · JS chunks y 1.6 · payload y 2.7 ·
 *                                           DOM plates y 3.9 and 5.0 (x 0.4, w 4.4)
 *   proxy pad    x 5.4..7.4,   y 2.2..4.6   proxy block (5.7, 2.7)
 *   server pad   x 7.8..17.8,  y 0.2..6.6   component tree: RootLayout (9.4, 0.95) · Home (9.6, 4.4) and
 *                                           About (12.6, 1.4) on the anti-diagonal · Like (12.6, 5.8)
 *                                           route table plates x 14.6, y 2.9 + 0.75 i (back-right corner)
 *   network lane x 0.2..12.4,  y 7.0..8.6   packet at x 1.0 (browser) · 5.0 (proxy) · 9.0 (server)
 */
const COLS = 18
const ROWS = 9

const BLOCK = { w: 3, d: 1.4, h: 0.7 }
const CENTRE: Record<NodeId, { x: number; y: number }> = {
  layout: { x: 9.4, y: 0.95 },
  home: { x: 9.6, y: 4.4 },
  about: { x: 12.6, y: 1.4 },
  like: { x: 12.6, y: 5.8 },
}
const LABEL: Record<NodeId, string> = { layout: 'RootLayout', home: 'Home', about: 'About', like: 'Like (ref)' }
const ORDER: NodeId[] = ['layout', 'about', 'home', 'like'] // back to front (x + y)
const EDGES: [NodeId, NodeId][] = [
  ['layout', 'home'],
  ['layout', 'about'],
  ['home', 'like'],
]

const ROUTES: { id: RouteId; label: string; dynamic: boolean }[] = [
  { id: 'home', label: 'ƒ /', dynamic: true },
  { id: 'about', label: 'ƒ /about', dynamic: true },
  { id: 'notFound', label: '○ /_not-found', dynamic: false },
]

const PACKET_X: Record<Zone, number> = { browser: 1.0, proxy: 5.0, server: 9.0 }

const nodeTone: Record<NodeState, ShadeName> = { idle: 'neutral', render: 'stack', sent: 'micro', ref: 'micro' }
const domTone: Record<DomState, ShadeName> = { html: 'neutral', live: 'micro', fresh: 'stack' }

const corner = (id: NodeId) => ({ x: CENTRE[id].x - BLOCK.w / 2, y: CENTRE[id].y - BLOCK.d / 2, z: 0 })
const mid = (id: NodeId) => ({ ...CENTRE[id], z: 0 })

export function Scene({ step }: { step: Step }) {
  const { focus, packet, server, dom } = step
  const present = ORDER.filter((id) => server[id])

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Request journey. Focus: ${focus}. ${packet ? `On the network: ${packet.label} at the ${packet.at}. ` : ''}Server: ${
        present.map((id) => `${LABEL[id]} ${server[id]}`).join(', ') || 'nothing rendering'
      }. Browser at ${step.url || 'nothing'}: ${dom.map((d) => `${d.label} ${d.state}`).join(', ') || 'empty page'}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={0.2} y={0.2} w={4.8} d={6.4} tone="neutral" label="browser" active={focus === 'browser'} />
      <IsoPad x={5.4} y={2.2} w={2} d={2.4} tone="neutral" label="proxy" active={focus === 'proxy'} />
      <IsoPad x={7.8} y={0.2} w={10} d={6.4} tone="neutral" label="server" active={focus === 'server'} />
      <IsoPad x={0.2} y={7.0} w={12.2} d={1.6} tone="webapi" label="network" active={!!packet} />

      {/* Route table: what the build decided. The row that matched this request is lit. */}
      {ROUTES.map((r, i) => (
        <IsoBlock
          key={`route-${r.id}`}
          at={{ x: 14.6, y: 2.9 + i * 0.75, z: 0 }}
          w={3}
          d={0.6}
          h={0.15}
          tone={step.match === r.id ? 'stack' : r.dynamic ? 'webapi' : 'macro'}
          label={r.label}
          labelOn="top"
          active={step.match === r.id}
        />
      ))}

      <IsoBlock
        key="proxy-block"
        at={{ x: 5.7, y: 2.7, z: 0 }}
        w={1.4}
        d={1.4}
        h={0.8}
        tone={step.proxy ? 'stack' : 'neutral'}
        label="proxy"
        active={step.proxy}
      />

      {/* Browser: what the tab holds. */}
      <AnimatePresence>
        {step.url && (
          <IsoBlock key="browser-url" at={{ x: 0.4, y: 0.5, z: 0 }} w={4.4} d={0.8} h={0.15} tone="neutral" label={`url ${step.url}`} labelOn="top" />
        )}
        {step.chunks !== 'none' && (
          <IsoBlock
            key="browser-chunks"
            at={{ x: 0.4, y: 1.6, z: 0 }}
            w={4.4}
            d={0.8}
            h={0.25}
            tone={step.chunks === 'loading' ? 'webapi' : 'micro'}
            label="JS chunks ×7"
            labelOn="top"
            active={step.chunks === 'loading'}
          />
        )}
        {step.payload && (
          <IsoBlock key="browser-payload" at={{ x: 0.4, y: 2.7, z: 0 }} w={4.4} d={0.8} h={0.25} tone="micro" label="self.__next_f" labelOn="top" />
        )}
        {dom.map((d, i) => (
          <IsoBlock
            key={`dom-${d.id}`}
            at={{ x: 0.4, y: 3.9 + i * 1.1, z: 0 }}
            w={4.4}
            d={0.8}
            h={0.35}
            tone={domTone[d.state]}
            label={d.label}
            labelOn="top"
            active={d.state === 'fresh'}
            enterFrom={{ x: 3, y: 0, z: 1 }}
          />
        ))}
      </AnimatePresence>

      {/* Server: the component tree for the matched route. */}
      <AnimatePresence>
        {EDGES.filter(([a, b]) => server[a] && server[b]).map(([a, b]) => (
          <IsoLink
            key={`edge-${b}`}
            from={mid(a)}
            to={mid(b)}
            color={server[b] === 'render' ? shades.stack.top : shades.neutral.edge}
            active={server[b] === 'render'}
            dashed={server[b] === 'ref'}
          />
        ))}
      </AnimatePresence>
      <AnimatePresence>
        {present.map((id) => {
          const s = server[id]!
          return (
            <IsoBlock
              key={`server-${id}`}
              at={corner(id)}
              {...BLOCK}
              h={s === 'ref' ? 0.3 : BLOCK.h}
              tone={nodeTone[s]}
              label={LABEL[id]}
              labelOn={s === 'ref' ? 'top' : 'front'}
              active={s === 'render'}
              enterFrom={{ x: 0, y: -1.5, z: 1.5 }}
            />
          )
        })}
      </AnimatePresence>

      {/* The one packet on the wire: keeps its id while it travels, so it slides. */}
      <AnimatePresence>
        {packet && (
          <IsoBlock
            key={`packet-${packet.id}`}
            at={{ x: PACKET_X[packet.at], y: 7.35, z: 0 }}
            w={3}
            d={0.9}
            h={0.4}
            tone={packet.tone}
            label={packet.label}
            labelOn="top"
            active
            enterFrom={{ x: 0, y: 0, z: 1.5 }}
            exitTo={{ x: -1, y: 0, z: 1 }}
          />
        )}
      </AnimatePresence>
    </svg>
  )
}
