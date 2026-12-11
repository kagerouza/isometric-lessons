import { AnimatePresence } from 'motion/react'
import { IsoArrow, IsoBlock, IsoGrid, IsoLink, IsoPad, shades, viewBoxFor, type ShadeName } from '../../../iso'
import type { NodeId, NodeState, Step } from './steps'

/*
 * Floor plan (world units). The component tree runs top-down on screen: siblings on the
 * anti-diagonal, each level further forward. The two providers are drawn as nested zones on
 * the floor under the subtree they cover (Page and below); App sits outside them.
 *
 *   App                    centre (2.0, 2.0)
 *   memo(Page)             centre (4.6, 4.6)
 *   Label / Avatar         centres (5.0, 7.8) / (7.8, 5.0)
 *   Theme provider zone    x 2.2–9.9, y 3.0–9.7   (outer)
 *   User provider zone     x 2.7–9.6,  y 3.4–8.8   (inner)
 */
const COLS = 10
const ROWS = 11
const BLOCK = { w: 3, d: 1.6, h: 0.7 }

const CENTRE: Record<NodeId, { x: number; y: number }> = {
  app: { x: 2.0, y: 2.0 },
  page: { x: 4.6, y: 4.6 },
  label: { x: 5.0, y: 7.8 },
  avatar: { x: 7.8, y: 5.0 },
}
const NAME: Record<NodeId, string> = { app: 'App', page: 'memo(Page)', label: 'Label', avatar: 'Avatar' }
const PARENT: Partial<Record<NodeId, NodeId>> = { page: 'app', label: 'page', avatar: 'page' }
const THEME_ZONE = { x: 2.2, y: 3.0, w: 7.7, d: 6.7 }
const USER_ZONE = { x: 2.7, y: 3.4, w: 6.9, d: 5.4 }

const toneOf: Record<NodeState, ShadeName> = {
  idle: 'neutral',
  render: 'stack',
  done: 'macro',
  skip: 'micro',
  dirty: 'webapi',
}

const corner = (id: NodeId) => ({ x: CENTRE[id].x - BLOCK.w / 2, y: CENTRE[id].y - BLOCK.d / 2, z: 0 })
const centre = (id: NodeId, z = 0) => ({ ...CENTRE[id], z })

export function Scene({ step }: { step: Step }) {
  const { nodes, read } = step
  const present = (Object.keys(CENTRE) as NodeId[]).filter((id) => nodes[id])
  const label = (id: NodeId) => {
    const v = id === 'label' ? read.label : id === 'avatar' ? read.avatar : undefined
    return v ? `${NAME[id]}: ${v}` : NAME[id]
  }

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Component tree. ${present.map((id) => `${NAME[id]}: ${nodes[id]}`).join(', ') || 'empty'}. ${
        step.theme ? `Theme value ${step.theme}, User value ${step.user}.` : 'No providers yet.'
      }`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />

      {step.theme && (
        <>
          <IsoPad
            {...THEME_ZONE}
            tone={step.themePad === 'changed' ? 'webapi' : step.themePad === 'set' ? 'stack' : 'neutral'}
            label={`Theme = ${step.theme}`}
            active={!!step.themePad}
          />
          <IsoPad {...USER_ZONE} tone={step.userPad ? 'stack' : 'neutral'} label={`User = ${step.user}`} active={!!step.userPad} />
        </>
      )}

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

      {/* The context change: from the provider's owner straight to the consumer, over Page. */}
      <AnimatePresence>
        {step.wire && (
          <IsoArrow key="wire" from={centre('app', 0.9)} to={centre('label', 0.9)} color={shades.webapi.top} arc={3} />
        )}
      </AnimatePresence>
    </svg>
  )
}
