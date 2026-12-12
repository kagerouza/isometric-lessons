import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, IsoRing, viewBoxFor } from '../../../iso'
import type { Step } from './steps'

/*
 * Floor plan (world units), 12 × 8. The client component's hook values sit on the back-left, what the
 * user sees in front of them; the request path runs right to the server.
 *
 *   hooks pad    x 0.2..5.4,  y 0.2..3.0   four value plates at y 0.4 + 0.62 i
 *   ui pad       x 0.2..5.4,  y 3.4..7.8   <li> plates at y 3.7 + 0.75 i · input + button at y 6.0
 *                                          · error <p> at y 7.0
 *   wire pad     x 5.8..8.2,  y 3.4..6.0   one packet at (5.9, 4.1)
 *   server pad   x 8.6..11.8, y 0.2..7.8   addTodo (8.8, 1.0) · todos plate (8.8, 4.4)
 */
const COLS = 12
const ROWS = 8

const HOOKS = { x: 0.2, y: 0.2, w: 5.2, d: 2.8 }
const UI = { x: 0.2, y: 3.4, w: 5.2, d: 4.4 }
const WIRE = { x: 5.8, y: 3.4, w: 2.4, d: 2.6 }
const SERVER = { x: 8.6, y: 0.2, w: 3.2, d: 7.6 }

const LI_Y = (i: number) => 3.7 + i * 0.75

export function Scene({ step }: { step: Step }) {
  const { focus, items, prop, input, pending, error, packet, action, todos, rolledBack } = step
  const guesses = items.filter((i) => i.kind === 'optimistic').length
  const hooks = [
    { id: 'prop', label: `todos prop: ${prop}`, hot: false },
    { id: 'shown', label: guesses ? `shown: ${items.length} (${guesses} opt.)` : `shown: ${items.length}`, hot: guesses > 0 },
    { id: 'pending', label: `isPending: ${pending}`, hot: pending },
    { id: 'error', label: `state.error: ${error ?? 'null'}`, hot: false },
  ]

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2)}
      className="h-auto w-full"
      role="img"
      aria-label={`List shows ${items.map((i) => i.text).join(', ')}. ${hooks.map((h) => h.label).join(', ')}. ${
        packet ? `On the wire: ${packet.label}. ` : ''
      }Server todos: ${todos}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad {...HOOKS} tone="neutral" label="TodoForm hooks" active={focus === 'hooks'} />
      <IsoPad {...UI} tone="micro" label="browser" active={focus === 'ui'} />
      <IsoPad {...WIRE} tone="webapi" label="network" active={focus === 'wire'} />
      <IsoPad {...SERVER} tone="neutral" label="server" active={focus === 'server'} />

      {hooks.map((h, i) => (
        <IsoBlock
          key={`hook-${h.id}`}
          at={{ x: 0.4, y: 0.4 + i * 0.62, z: 0 }}
          w={4.8}
          d={0.5}
          h={0.12}
          tone={h.hot ? 'stack' : 'neutral'}
          label={h.label}
          labelOn="top"
        />
      ))}

      {/* What the user sees: confirmed items green, the guess amber. */}
      {rolledBack && <IsoRing cx={2.8} cy={LI_Y(items.length) + 0.3} r={1} spinning label="rolled back" tone="alert" />}
      <AnimatePresence>
        {items.map((it, i) => (
          <IsoBlock
            key={`li-${it.id}`}
            at={{ x: 0.4, y: LI_Y(i), z: 0 }}
            w={4.8}
            d={0.6}
            h={it.kind === 'optimistic' ? 0.3 : 0.15}
            tone={it.kind === 'optimistic' ? 'stack' : 'micro'}
            label={it.text}
            labelOn="top"
            active={it.kind === 'optimistic'}
            enterFrom={{ x: 0, y: 0, z: 1.5 }}
            exitTo={{ x: 0, y: 0, z: 1.5 }}
          />
        ))}
      </AnimatePresence>
      <IsoBlock at={{ x: 0.4, y: 6.0, z: 0 }} w={2.7} d={0.8} h={0.25} tone="neutral" label={input ? `"${input}"` : 'input'} labelOn="top" />
      <IsoBlock
        at={{ x: 3.2, y: 6.0, z: 0 }}
        w={2.0}
        d={0.8}
        h={0.35}
        tone={pending ? 'stack' : 'neutral'}
        label={pending ? 'Adding…' : 'Add'}
        labelOn="top"
      />
      <AnimatePresence>
        {error && (
          <IsoBlock key="error" at={{ x: 0.4, y: 7.0, z: 0 }} w={4.8} d={0.55} h={0.12} tone="neutral" label={`<p>${error}</p>`} labelOn="top" />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {packet && (
          <IsoBlock
            key={`packet-${packet.id}`}
            at={{ x: 5.9, y: 4.1, z: 0 }}
            w={2.2}
            d={1.2}
            h={0.45}
            tone={packet.kind === 'req' ? 'webapi' : 'micro'}
            label={packet.label}
            active
            enterFrom={packet.kind === 'req' ? { x: -3, y: 0, z: 0.5 } : { x: 3, y: 0, z: 0.5 }}
            exitTo={packet.kind === 'req' ? { x: 3, y: 0, z: 0.5 } : { x: -3, y: 0, z: 0.5 }}
          />
        )}
      </AnimatePresence>

      <IsoBlock
        at={{ x: 8.8, y: 1.0, z: 0 }}
        w={2.8}
        d={1.4}
        h={0.8}
        tone={action === 'run' ? 'stack' : action === 'done' ? 'micro' : 'neutral'}
        label={action === 'run' ? 'wait 1s' : 'addTodo'}
        active={action === 'run'}
      />
      <IsoBlock at={{ x: 8.8, y: 4.4, z: 0 }} w={2.8} d={1.2} h={0.35} tone="neutral" label={`todos: ${todos}`} />
    </svg>
  )
}
