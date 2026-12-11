import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoLink, IsoPad, shades, viewBoxFor, type ShadeName } from '../../../iso'
import type { Lane, NodeId, NodeState, Step } from './steps'

/*
 * Floor plan (world units), 12 × 10. Tree levels step (+2.2, +2.2); siblings sit on the
 * anti-diagonal so they are level on screen.
 *
 *   App                      centre (2.4, 2.0)
 *   <input> / memo(List)     centres (3.2, 5.6) / (6.0, 2.8)
 *   Row 1 / Row 2 / Row 3    centres (5.9, 7.3) / (8.2, 5.0) / (10.5, 2.7), w 2.2
 *   values (back right)      x 7.8..10.8, y 0.1..1.7: text plate, query plate
 *   lane plate (left)        x 0.2..3.2,  y 3.3..4.0
 *   screen pad (front left)  x 0.3..4.0,  y 7.9..9.7: committed input + list
 */
const COLS = 12
const ROWS = 10
const BLOCK = { w: 3, d: 1.4, h: 0.7 }
const ROW = { w: 2.2, d: 1.2, h: 0.6 }
const PLATE = { w: 3, d: 0.7, h: 0.25 }

const CENTRE: Record<NodeId, { x: number; y: number }> = {
  app: { x: 2.4, y: 2.0 },
  input: { x: 3.2, y: 5.6 },
  list: { x: 6.0, y: 2.8 },
  row1: { x: 5.9, y: 7.3 },
  row2: { x: 8.2, y: 5.0 },
  row3: { x: 10.5, y: 2.7 },
}
const LABEL: Record<NodeId, string> = {
  app: 'App',
  input: '<input>',
  list: 'memo(List)',
  row1: 'Row 1',
  row2: 'Row 2',
  row3: 'Row 3',
}
const PARENT: Partial<Record<NodeId, NodeId>> = { input: 'app', list: 'app', row1: 'list', row2: 'list', row3: 'list' }
const ORDER: NodeId[] = ['app', 'list', 'input', 'row3', 'row2', 'row1'] // back to front (x + y)
const isRow = (id: NodeId) => id.startsWith('row')

const toneOf: Record<NodeState, ShadeName> = {
  idle: 'neutral',
  render: 'stack',
  done: 'macro',
  skip: 'micro',
  dirty: 'webapi',
}
const LANE_LABEL: Record<Lane, string> = { none: 'idle', urgent: 'urgent render', background: 'background' }

const centre = (id: NodeId) => ({ ...CENTRE[id], z: 0 })
const corner = (id: NodeId) => {
  const s = isRow(id) ? ROW : BLOCK
  return { x: CENTRE[id].x - s.w / 2, y: CENTRE[id].y - s.d / 2, z: 0 }
}

export function Scene({ step }: { step: Step }) {
  const { nodes, text, query, lane, screen } = step
  const present = ORDER.filter((id) => nodes[id])
  const lagging = query !== text

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2)}
      className="h-auto w-full"
      role="img"
      aria-label={`${LANE_LABEL[lane]}. text "${text}", query "${query}". ${present
        .map((id) => `${LABEL[id]} ${nodes[id]}`)
        .join(', ')}. Screen: ${screen ? `input "${screen.input}", list "${screen.list}"` : 'empty'}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={0.3} y={7.9} w={3.7} d={1.8} tone="neutral" label="screen" active={!!screen?.flash} />

      <IsoBlock
        at={{ x: 7.8, y: 0.1, z: 0 }}
        {...PLATE}
        tone="neutral"
        label={`text "${text}"`}
        labelOn="top"
      />
      <IsoBlock
        at={{ x: 7.8, y: 0.95, z: 0 }}
        {...PLATE}
        tone={lagging ? 'webapi' : 'neutral'}
        label={`query "${query}"`}
        labelOn="top"
        active={lagging}
      />
      <IsoBlock
        at={{ x: 0.2, y: 3.3, z: 0 }}
        {...PLATE}
        tone="neutral"
        active={lane !== 'none'}
        label={LANE_LABEL[lane]}
        labelOn="top"
      />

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
              {...(isRow(id) ? ROW : BLOCK)}
              tone={toneOf[state]}
              label={LABEL[id]}
              active={state === 'render' || state === 'dirty'}
              enterFrom={{ x: 0, y: -2, z: 1.5 }}
            />
          )
        })}
      </AnimatePresence>

      <AnimatePresence>
        {screen && (
          <IsoBlock
            key="screen-input"
            at={{ x: 0.5, y: 8.05, z: 0 }}
            w={3.2}
            d={0.7}
            h={0.25}
            tone={screen.flash === 'input' || screen.flash === 'both' ? 'stack' : 'neutral'}
            label={`input "${screen.input}"`}
            labelOn="top"
            enterFrom={{ x: 0, y: -1.5, z: 1 }}
          />
        )}
        {screen && (
          <IsoBlock
            key="screen-list"
            at={{ x: 0.5, y: 8.85, z: 0 }}
            w={3.2}
            d={0.7}
            h={0.25}
            tone={screen.flash === 'list' || screen.flash === 'both' ? 'stack' : 'neutral'}
            label={`list "${screen.list}"`}
            labelOn="top"
            enterFrom={{ x: 0, y: -1.5, z: 1 }}
          />
        )}
      </AnimatePresence>
    </svg>
  )
}
