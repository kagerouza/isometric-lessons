import { AnimatePresence } from 'motion/react'
import { IsoArrow, IsoBlock, IsoGrid, IsoLink, IsoPad, shades, viewBoxFor, type Point3, type ShadeName } from '../../../iso'
import type { Arrow, NodeId, NodeState, Step } from './steps'

/*
 * Floor plan (world units). The component tree sits on the left: App above, the two Badge
 * instances level with each other on the anti-diagonal. The store lives outside React, in its
 * own zone to the right: the count block at the back, one thin plate per subscribed listener
 * in front of it.
 *
 *   App                 centre (2.4, 2.4)
 *   Cart / Menu         centres (2.8, 5.6) / (5.6, 2.8)
 *   store zone          x 7.6–11.2, y 0.3–3.0
 *     count block       x 7.9–10.9, y 0.4–1.6
 *     listener plates   x 7.9–9.3 (Cart) and 9.5–10.9 (Menu), y 2.0–2.8
 */
const COLS = 12
const ROWS = 7
const BLOCK = { w: 3, d: 1.6, h: 0.7 }
const COUNT = { at: { x: 7.9, y: 0.4, z: 0 }, w: 3, d: 1.2, h: 0.7 }
const PLATE = { w: 1.4, d: 0.8, h: 0.25 }
const LISTENER_AT: Record<'cart' | 'menu', Point3> = {
  cart: { x: 7.9, y: 2.0, z: 0 },
  menu: { x: 9.5, y: 2.0, z: 0 },
}

const CENTRE: Record<NodeId, { x: number; y: number }> = {
  app: { x: 2.4, y: 2.4 },
  cart: { x: 2.8, y: 5.6 },
  menu: { x: 5.6, y: 2.8 },
}
const NAME: Record<NodeId, string> = { app: 'App', cart: 'Cart', menu: 'Menu' }

const toneOf: Record<NodeState, ShadeName> = {
  idle: 'neutral',
  render: 'stack',
  done: 'macro',
  dirty: 'webapi',
}

const corner = (id: NodeId) => ({ x: CENTRE[id].x - BLOCK.w / 2, y: CENTRE[id].y - BLOCK.d / 2, z: 0 })
const top = (id: NodeId): Point3 => ({ ...CENTRE[id], z: BLOCK.h })
const countTop: Point3 = { x: COUNT.at.x + COUNT.w / 2, y: COUNT.at.y + COUNT.d / 2, z: COUNT.h }
const plateTop = (id: 'cart' | 'menu'): Point3 => ({
  x: LISTENER_AT[id].x + PLATE.w / 2,
  y: LISTENER_AT[id].y + PLATE.d / 2,
  z: PLATE.h,
})

function arrowProps(a: Arrow) {
  switch (a.kind) {
    case 'read':
      return { from: countTop, to: top(a.to), color: shades.stack.top }
    case 'subscribe':
      return { from: top(a.from), to: plateTop(a.from), color: shades.macro.top }
    case 'notify':
      return { from: plateTop(a.to), to: top(a.to), color: shades.webapi.top }
  }
}
const arrowKey = (a: Arrow) => `arrow-${a.kind}-${'to' in a ? a.to : a.from}`

export function Scene({ step }: { step: Step }) {
  const { nodes, seen } = step
  const present = (Object.keys(CENTRE) as NodeId[]).filter((id) => nodes[id])
  const label = (id: NodeId) => {
    const v = id === 'app' ? undefined : seen[id]
    return v === undefined ? NAME[id] : `${NAME[id]}: ${v}`
  }

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Store count ${step.count}, listeners: ${step.listeners.join(', ') || 'none'}. Components: ${
        present.map((id) => `${label(id)} ${nodes[id]}`).join(', ') || 'none'
      }.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={7.6} y={0.3} w={3.6} d={2.7} tone="neutral" label="store" active={!!step.countHot} />

      <AnimatePresence>
        {(['cart', 'menu'] as const)
          .filter((id) => nodes[id] && nodes.app)
          .map((id) => (
            <IsoLink
              key={`edge-${id}`}
              from={{ ...CENTRE.app, z: 0 }}
              to={{ ...CENTRE[id], z: 0 }}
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
              at={corner(id)}
              {...BLOCK}
              tone={toneOf[state]}
              label={label(id)}
              active={state === 'render' || state === 'dirty'}
              enterFrom={id === 'app' ? { x: 0, y: 0, z: 2 } : { x: 0, y: -2, z: 1.5 }}
            />
          )
        })}
      </AnimatePresence>

      <IsoBlock
        at={COUNT.at}
        w={COUNT.w}
        d={COUNT.d}
        h={COUNT.h}
        tone={step.countHot ? 'webapi' : 'neutral'}
        label={`count: ${step.count}`}
        active={step.countHot}
      />

      <AnimatePresence>
        {step.listeners.map((id) => (
          <IsoBlock
            key={`listener-${id}`}
            at={LISTENER_AT[id]}
            {...PLATE}
            tone="macro"
            label={NAME[id]}
            labelOn="top"
            enterFrom={{ x: -2, y: 1, z: 1 }}
          />
        ))}
      </AnimatePresence>

      <AnimatePresence>
        {step.arrows.map((a) => (
          <IsoArrow key={arrowKey(a)} {...arrowProps(a)} arc={2} />
        ))}
      </AnimatePresence>
    </svg>
  )
}
