import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoLink, IsoPad, shades, viewBoxFor, type ShadeName } from '../../../iso'
import type { DomId, NodeId, NodeState, PromiseId, PromiseState, Step } from './steps'

/*
 * Floor plan (world units), 12 × 11. The tree runs from the back corner toward the front, one
 * level per (+2.2, +2.2); siblings sit on the anti-diagonal (±1.4, ∓1.4) so they are level on screen.
 *
 *   App                      centre (2.2, 1.8)
 *   Suspense page (outer)    centre (4.4, 4.0)
 *   User / Suspense posts    centres (5.2, 7.6) / (8.0, 4.8)
 *   Posts                    centre (10.2, 7.0)
 *   promises pad (back right)  x 8.4..11.8, y 0.2..2.7: userP, postsP plates
 *   screen pad (front left)    x 0.3..4.1,  y 8.5..10.5: committed DOM plates
 */
const COLS = 12
const ROWS = 11
const BLOCK = { w: 3, d: 1.4, h: 0.7 }
const PLATE = { w: 3, d: 0.85, h: 0.25 }

const CENTRE: Record<NodeId, { x: number; y: number }> = {
  app: { x: 2.2, y: 1.8 },
  outer: { x: 4.4, y: 4.0 },
  user: { x: 5.2, y: 7.6 },
  inner: { x: 8.0, y: 4.8 },
  posts: { x: 10.2, y: 7.0 },
}
const LABEL: Record<NodeId, string> = {
  app: 'App',
  outer: 'Suspense page',
  user: 'User',
  inner: 'Suspense posts',
  posts: 'Posts',
}
const PARENT: Partial<Record<NodeId, NodeId>> = { outer: 'app', user: 'outer', inner: 'outer', posts: 'inner' }
const ORDER: NodeId[] = ['app', 'outer', 'inner', 'user', 'posts'] // back to front (x + y)

const PROMISE_AT: Record<PromiseId, { x: number; y: number }> = {
  userP: { x: 8.6, y: 0.4 },
  postsP: { x: 8.6, y: 1.5 },
}
const PROMISE_LABEL: Record<PromiseId, Record<PromiseState, string>> = {
  userP: { pending: 'userP pending', resolved: "userP → 'Ada'" },
  postsP: { pending: 'postsP pending', resolved: 'postsP → 3' },
}
const DOM_AT: Record<DomId, { x: number; y: number }> = {
  h1: { x: 0.6, y: 8.7 },
  p: { x: 0.6, y: 9.6 },
}

const toneOf: Record<NodeState, ShadeName> = {
  idle: 'neutral',
  render: 'stack',
  done: 'macro',
  suspended: 'webapi',
  fallback: 'webapi',
}

const corner = (c: { x: number; y: number }) => ({ x: c.x - BLOCK.w / 2, y: c.y - BLOCK.d / 2, z: 0 })
const centre = (id: NodeId) => ({ ...CENTRE[id], z: 0 })

export function Scene({ step }: { step: Step }) {
  const { nodes, promises, dom } = step
  const present = ORDER.filter((id) => nodes[id])

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Tree: ${present.map((id) => `${LABEL[id]} ${nodes[id]}`).join(', ') || 'empty'}. Promises: userP ${
        promises.userP
      }, postsP ${promises.postsP}. Screen: ${dom.map((d) => d.text).join(', ') || 'empty'}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={8.4} y={0.2} w={3.4} d={2.4} tone="neutral" label="promises" />
      <IsoPad x={0.3} y={8.5} w={3.8} d={2.0} tone="neutral" label="screen" active={dom.some((d) => d.flash)} />

      {(Object.keys(PROMISE_AT) as PromiseId[]).map((id) => (
        <IsoBlock
          key={`promise-${id}`}
          at={{ ...PROMISE_AT[id], z: 0 }}
          {...PLATE}
          tone={promises[id] === 'pending' ? 'webapi' : 'micro'}
          label={PROMISE_LABEL[id][promises[id]]}
          labelOn="top"
        />
      ))}

      <AnimatePresence>
        {present
          .filter((id) => PARENT[id] && nodes[PARENT[id]!])
          .map((id) => (
            <IsoLink
              key={`edge-${id}`}
              from={centre(PARENT[id]!)}
              to={centre(id)}
              color={nodes[id] === 'render' ? shades.stack.top : shades.neutral.edge}
              active={nodes[id] === 'render'}
            />
          ))}
      </AnimatePresence>

      <AnimatePresence>
        {present.map((id) => {
          const state = nodes[id]!
          return (
            <IsoBlock
              key={`node-${id}`}
              at={corner(CENTRE[id])}
              {...BLOCK}
              tone={toneOf[state]}
              label={LABEL[id]}
              active={state === 'render'}
              enterFrom={{ x: 0, y: -2, z: 1.5 }}
            />
          )
        })}
      </AnimatePresence>

      <AnimatePresence>
        {dom.map((d) => (
          <IsoBlock
            key={`dom-${d.id}-${d.text}`}
            at={{ ...DOM_AT[d.id], z: 0 }}
            w={3.2}
            d={0.8}
            h={0.25}
            tone={d.flash ? 'stack' : 'neutral'}
            label={d.text}
            labelOn="top"
            active={d.flash}
            enterFrom={{ x: 0, y: -1.5, z: 1 }}
          />
        ))}
      </AnimatePresence>
    </svg>
  )
}
