import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoLink, IsoPad, shades, viewBoxFor, type ShadeName } from '../../../iso'
import type { LaneId, NodeId, NodeState, Step } from './steps'

/*
 * Floor plan (world units). Along the back: the committed screen on the left, the two lanes on
 * the right (each a row of queued updates, reading along +x). In front: the component tree, App
 * above List, the three Items level on the anti-diagonal.
 *
 *   screen zone      x 0.2–3.6, y 0.3–3.5   plates: input / list / isPending
 *   urgent lane      x 4.4–10.6, y 0.3–1.5
 *   transition lane  x 4.4–10.6, y 2.6–3.8
 *   App              centre (2.0, 5.8)
 *   List             centre (4.0, 7.8)
 *   Item 0 / 1 / 2   centres (3.4, 11.8) / (5.6, 9.6) / (7.8, 7.4)
 */
const COLS = 11
const ROWS = 13
const BLOCK = { w: 3, d: 1.6, h: 0.7 }
const ITEM = { w: 2.2, d: 1.2, h: 0.6 }
const PLATE = { w: 3, d: 0.8, h: 0.25 }
const UPDATE = { w: 2.8, d: 0.8, h: 0.5 }

const SCREEN = { x: 0.2, y: 0.3, w: 3.4, d: 3.2 }
const LANE: Record<LaneId, { x: number; y: number; w: number; d: number }> = {
  urgent: { x: 4.4, y: 0.3, w: 6.2, d: 1.2 },
  transition: { x: 4.4, y: 2.6, w: 6.2, d: 1.2 },
}

const CENTRE: Record<NodeId, { x: number; y: number }> = {
  app: { x: 2.0, y: 5.8 },
  list: { x: 4.0, y: 7.8 },
  item0: { x: 3.4, y: 11.8 },
  item1: { x: 5.6, y: 9.6 },
  item2: { x: 7.8, y: 7.4 },
}
const PARENT: Partial<Record<NodeId, NodeId>> = { list: 'app', item0: 'list', item1: 'list', item2: 'list' }
const ORDER: NodeId[] = ['app', 'list', 'item2', 'item1', 'item0']

const toneOf: Record<NodeState, ShadeName> = {
  idle: 'neutral',
  render: 'stack',
  done: 'macro',
  skip: 'micro',
  dirty: 'webapi',
}

const size = (id: NodeId) => (id === 'app' || id === 'list' ? BLOCK : ITEM)
const corner = (id: NodeId) => ({ x: CENTRE[id].x - size(id).w / 2, y: CENTRE[id].y - size(id).d / 2, z: 0 })
const quoted = (s: string) => `"${s}"`

export function Scene({ step }: { step: Step }) {
  const { nodes, lanes, screen } = step
  const present = ORDER.filter((id) => nodes[id])
  const name = (id: NodeId) =>
    id === 'app' ? 'App' : id === 'list' ? (step.listQuery !== undefined ? `List ${quoted(step.listQuery)}` : 'List') : `Item ${id.slice(4)}`
  const plates = screen
    ? ([
        { id: 'input', text: `input ${quoted(screen.input)}` },
        { id: 'list', text: `list ${quoted(screen.list)}` },
        { id: 'pending', text: `pending ${screen.pending}` },
      ] as const)
    : []

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Urgent lane: ${lanes.urgent.map((u) => u.label).join(', ') || 'empty'}. Transition lane: ${
        lanes.transition.map((u) => u.label).join(', ') || 'empty'
      }. ${step.rendering ? `Rendering the ${step.rendering} lane. ` : ''}Components: ${present
        .map((id) => `${name(id)} ${nodes[id]}`)
        .join(', ')}. Screen: ${plates.map((p) => p.text).join(', ') || 'empty'}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />

      <IsoPad {...SCREEN} tone="neutral" label="screen" active={!!screen?.flash?.length} />
      <IsoPad {...LANE.urgent} tone="neutral" label="urgent lane" active={step.rendering === 'urgent'} />
      <IsoPad {...LANE.transition} tone="neutral" label="transition lane" active={step.rendering === 'transition'} />

      <AnimatePresence>
        {plates.map((p, i) => {
          const hot = screen?.flash?.includes(p.id)
          return (
            <IsoBlock
              key={`screen-${p.id}`}
              at={{ x: SCREEN.x + 0.2, y: SCREEN.y + 0.2 + i * 1.0, z: 0 }}
              {...PLATE}
              tone={hot ? 'stack' : 'neutral'}
              label={p.text}
              labelOn="top"
              active={hot}
              enterFrom={{ x: 0, y: 0, z: 1 }}
            />
          )
        })}
      </AnimatePresence>

      {(['urgent', 'transition'] as const).map((lane) => (
        <AnimatePresence key={`lane-${lane}`}>
          {lanes[lane].map((u, i) => (
            <IsoBlock
              key={`update-${u.id}`}
              at={{ x: LANE[lane].x + 0.2 + i * 3.0, y: LANE[lane].y + 0.2, z: 0 }}
              {...UPDATE}
              tone={u.work ? 'stack' : 'webapi'}
              label={u.label}
              active={u.work}
              enterFrom={{ x: 2, y: 0, z: 1.5 }}
              exitTo={{ x: -3, y: 2, z: 1 }}
            />
          ))}
        </AnimatePresence>
      ))}

      <AnimatePresence>
        {present
          .filter((id) => PARENT[id] && nodes[PARENT[id]!])
          .map((id) => (
            <IsoLink
              key={`edge-${id}`}
              from={{ ...CENTRE[PARENT[id]!], z: 0 }}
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
              {...size(id)}
              tone={toneOf[state]}
              label={name(id)}
              active={state === 'render' || state === 'dirty'}
              enterFrom={id === 'app' ? { x: 0, y: 0, z: 2 } : { x: 0, y: -2, z: 1.5 }}
            />
          )
        })}
      </AnimatePresence>
    </svg>
  )
}
