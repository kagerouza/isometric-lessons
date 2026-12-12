import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, IsoRing, viewBoxFor, type ShadeName } from '../../../iso'
import type { Step, Work } from './steps'

/*
 * Floor plan (world units), 12 × 8. The cache shelf sits on the back row, the request path
 * (browser → wire → server) runs across the front.
 *
 *   cache shelf   x 7.6..11.8, y 0.2..1.8   one plate: the prerendered "/" (dims when stale)
 *   browser pad   x 0.2..3.8,  y 2.2..7.8   <li> plates at y 2.5 + 0.8 i · form block at y 5.6
 *   wire pad      x 4.2..7.2,  y 3.8..5.8   one packet (request or response) at (4.4, 4.2)
 *   server pad    x 7.6..11.8, y 2.2..7.8   addTodo (y 2.5) · Page (y 4.3) · todos plate (y 6.1)
 */
const COLS = 12
const ROWS = 8

const CACHE = { x: 7.6, y: 0.2, w: 4.2, d: 1.6 }
const BROWSER = { x: 0.2, y: 2.2, w: 3.6, d: 5.6 }
const WIRE = { x: 4.2, y: 3.8, w: 3, d: 2 }
const SERVER = { x: 7.6, y: 2.2, w: 4.2, d: 5.6 }

const workTone: Record<Work, ShadeName> = { idle: 'neutral', run: 'stack', done: 'micro' }

export function Scene({ step }: { step: Step }) {
  const { focus, client, items, input, submitting, packet, action, page, todos, cache, alert } = step
  const clientLabel = client === 'js' ? 'browser' : client === 'nojs' ? 'browser · js off' : 'curl'

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2)}
      className="h-auto w-full"
      role="img"
      aria-label={`${clientLabel} shows ${items.join(', ') || 'nothing'}. ${
        packet ? `On the wire: ${packet.label}. ` : ''
      }Server: addTodo ${action}, Page ${page}, todos has ${todos} items. Cached / is ${cache}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad {...CACHE} tone="macro" label="cache" active={focus === 'cache'} />
      <IsoPad {...BROWSER} tone="micro" label={clientLabel} active={focus === 'browser'} />
      <IsoPad {...WIRE} tone="webapi" label="network" active={focus === 'wire'} />
      <IsoPad {...SERVER} tone="neutral" label="server" active={focus === 'server'} />

      {/* Browser: the list, then the form (or the curl command). */}
      <AnimatePresence>
        {items.map((t, i) => (
          <IsoBlock
            key={`li-${t}`}
            at={{ x: 0.4, y: 2.5 + i * 0.8, z: 0 }}
            w={3.2}
            d={0.6}
            h={0.15}
            tone="micro"
            label={t}
            labelOn="top"
            enterFrom={{ x: 3, y: 0, z: 1 }}
          />
        ))}
        {client === 'curl' ? (
          <IsoBlock key="form-curl" at={{ x: 0.4, y: 5.6, z: 0 }} w={3.2} d={1.4} h={0.45} tone="webapi" label="text=spam" />
        ) : (
          <IsoBlock
            key="form"
            at={{ x: 0.4, y: 5.6, z: 0 }}
            w={3.2}
            d={1.4}
            h={0.45}
            tone={submitting ? 'stack' : 'neutral'}
            label={input ? `"${input}"` : '<form>'}
            active={submitting}
          />
        )}
      </AnimatePresence>

      {/* Cache shelf: the build's / */}
      <IsoBlock
        at={{ x: 7.8, y: 0.45, z: 0 }}
        w={3.8}
        d={1}
        h={0.2}
        tone={cache === 'fresh' ? 'macro' : 'neutral'}
        label={cache === 'fresh' ? '/  html + rsc' : '/  stale'}
        labelOn="top"
      />

      {/* The wire: one message at a time. */}
      {alert && <IsoRing cx={5.7} cy={4.8} r={1.5} spinning label="public endpoint" tone="alert" />}
      <AnimatePresence>
        {packet && (
          <IsoBlock
            key={`packet-${packet.id}`}
            at={{ x: 4.4, y: 4.2, z: 0 }}
            w={2.6}
            d={1.2}
            h={0.5}
            tone={packet.kind === 'req' ? 'webapi' : 'micro'}
            label={packet.label}
            active
            enterFrom={packet.kind === 'req' ? { x: -3, y: 0, z: 0.5 } : { x: 3, y: 0, z: 0.5 }}
            exitTo={packet.kind === 'req' ? { x: 3, y: 0, z: 0.5 } : { x: -3, y: 0, z: 0.5 }}
          />
        )}
      </AnimatePresence>

      {/* Server: the action, the page it re-renders, the data they share. */}
      <IsoBlock at={{ x: 7.9, y: 2.5, z: 0 }} w={3.4} d={1.3} h={0.7} tone={workTone[action]} label="addTodo" active={action === 'run'} />
      <IsoBlock at={{ x: 7.9, y: 4.3, z: 0 }} w={3.4} d={1.3} h={0.7} tone={workTone[page]} label="Page" active={page === 'run'} />
      <IsoBlock
        at={{ x: 7.9, y: 6.1, z: 0 }}
        w={3.4}
        d={1.2}
        h={0.35}
        tone={action === 'run' ? 'stack' : 'neutral'}
        label={`todos: ${todos}`}
      />
    </svg>
  )
}
