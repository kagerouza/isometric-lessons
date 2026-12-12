import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoLink, IsoPad, IsoRing, shades, viewBoxFor, type Point3, type ShadeName } from '../../../iso'
import type { NodeId, State, Step, ThrownAt } from './steps'

/*
 * Floor plan (world units), 12 × 9. The route tree uses the React course layout: siblings on the
 * anti-diagonal, each level further forward. The response sits on the front-right.
 *
 *   root layout.tsx   centre (2.0, 2.0)
 *   posts/            centre (6.0, 1.5)     dash/layout     centre (2.8, 4.7)     level 1
 *   [id]/page         centre (9.0, 2.5)     stats/page      centre (5.3, 6.2)     level 2
 *   not-found pad     x 7.4..10.8, y 1.4..4.6   (posts/not-found.tsx wraps the [id] page)
 *   error pad         x 3.7..7.0,  y 5.4..8.1   (stats/error.tsx wraps the stats page)
 *   response pad      x 8.0..11.8, y 5.0..8.6   status plate y 5.4 · screen plate y 6.9
 */
const COLS = 12
const ROWS = 9

type Node = { cx: number; cy: number; w: number; d: number; h: number; label: string }
const NODES: Record<NodeId, Node> = {
  root: { cx: 2.0, cy: 2.0, w: 3.0, d: 1.4, h: 0.7, label: 'layout.tsx' },
  posts: { cx: 6.0, cy: 1.5, w: 2.6, d: 1.2, h: 0.5, label: 'posts/' },
  id: { cx: 9.0, cy: 2.5, w: 2.6, d: 1.2, h: 0.6, label: '[id]/page' },
  dash: { cx: 2.8, cy: 4.7, w: 2.6, d: 1.2, h: 0.6, label: 'dash/layout' },
  stats: { cx: 5.3, cy: 6.2, w: 2.6, d: 1.2, h: 0.6, label: 'stats/page' },
}
const ORDER: NodeId[] = ['root', 'posts', 'dash', 'id', 'stats'] // back to front
const EDGES: [NodeId, NodeId][] = [
  ['root', 'posts'],
  ['root', 'dash'],
  ['posts', 'id'],
  ['dash', 'stats'],
]

const tone: Record<State, ShadeName> = { idle: 'neutral', render: 'stack', sent: 'micro', dynamic: 'webapi' }

/** Where the thrown token hovers or lands. */
const THROWN: Record<ThrownAt, Point3> = {
  id: { x: 7.6, y: 1.9, z: 1.3 },
  stats: { x: 3.9, y: 5.6, z: 1.3 },
  notfound: { x: 7.6, y: 3.7, z: 0 },
  error: { x: 3.9, y: 7.2, z: 0 },
  top: { x: 0.4, y: 3.1, z: 0.9 },
}

const mid = (n: Node): Point3 => ({ x: n.cx, y: n.cy })

export function Scene({ step }: { step: Step }) {
  const { focus, nodes, thrown } = step
  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Route tree: ${ORDER.map((id) => `${NODES[id].label} ${nodes[id] ?? 'idle'}`).join(', ')}. ${
        thrown ? `Thrown: ${thrown.label} at ${thrown.at}${thrown.swallowed ? ', swallowed by a catch' : ''}.` : ''
      } ${step.status ? `Response ${step.status}` : ''}${step.screen ? `, page shows ${step.screen}` : ''}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />

      <IsoPad x={7.4} y={1.4} w={3.4} d={3.2} tone="neutral" label="not-found.tsx" active={focus === 'notfound'} />
      <IsoPad x={3.7} y={5.4} w={3.3} d={2.7} tone="neutral" label="error.tsx" active={focus === 'error'} />
      <IsoPad x={8.0} y={5.0} w={3.8} d={3.6} tone="micro" label="response" active={focus === 'response'} />

      {EDGES.map(([a, b]) => (
        <IsoLink
          key={`edge-${b}`}
          from={mid(NODES[a])}
          to={mid(NODES[b])}
          color={nodes[b] === 'render' ? shades.stack.top : shades.neutral.edge}
          active={nodes[b] === 'render'}
        />
      ))}

      {step.alert && <IsoRing cx={5.3} cy={6.2} r={1.7} spinning tone="alert" />}

      {ORDER.map((id) => {
        const n = NODES[id]
        const s = nodes[id] ?? 'idle'
        return (
          <IsoBlock
            key={`node-${id}`}
            at={{ x: n.cx - n.w / 2, y: n.cy - n.d / 2, z: 0 }}
            w={n.w}
            d={n.d}
            h={n.h}
            tone={tone[s]}
            label={n.label}
            active={s === 'render'}
          />
        )
      })}

      <AnimatePresence>
        {step.status && (
          <IsoBlock
            key={`status-${step.status}`}
            at={{ x: 8.4, y: 5.4, z: 0 }}
            w={3.0}
            d={1.2}
            h={0.2}
            tone={step.status.startsWith('2') ? 'micro' : 'webapi'}
            label={`HTTP ${step.status}`}
            labelOn="top"
            enterFrom={{ x: -2, y: 0, z: 1 }}
          />
        )}
        {step.screen && (
          <IsoBlock
            key={`screen-${step.screen}`}
            at={{ x: 8.4, y: 6.9, z: 0 }}
            w={3.0}
            d={1.4}
            h={0.15}
            tone="micro"
            label={step.screen}
            labelOn="top"
            enterFrom={{ x: -2, y: 0, z: 1 }}
          />
        )}
      </AnimatePresence>

      {/* The thrown value: keeps its id while it travels, so it flies from the page to whoever catches it. */}
      <AnimatePresence>
        {thrown && (
          <IsoBlock
            key={`thrown-${thrown.id}`}
            at={THROWN[thrown.at]}
            w={3.2}
            d={0.8}
            h={0.3}
            tone={thrown.swallowed ? 'neutral' : thrown.id === 'error' ? 'webapi' : 'stack'}
            label={thrown.label}
            labelOn="top"
            active={!thrown.swallowed}
            enterFrom={{ x: 0, y: 0, z: -1 }}
            exitTo={{ x: 0, y: 0, z: 1.5 }}
          />
        )}
      </AnimatePresence>
    </svg>
  )
}
