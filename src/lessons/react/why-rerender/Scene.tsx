import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoLink, shades, viewBoxFor, type ShadeName } from '../../../iso'
import type { DomId, NodeId, NodeState, Step } from './steps'

/*
 * Floor plan (world units). A tree reads top-down on screen when siblings sit on the floor's
 * anti-diagonal (x + 2.8, y - 2.8 per sibling: same screen height) and each level is further
 * forward (larger x + y). App sits straight above Sidebar; each DOM node sits in front of its
 * component.
 *
 *   App                 centre (2.8, 2.0)
 *   Counter / Sidebar / Footer   centres (2.5, 7.3) / (5.3, 4.5) / (8.1, 1.7)
 *   DOM plates          each child's centre + (1.6, 1.6)
 */
const COLS = 12
const ROWS = 10
const BLOCK = { w: 3, d: 1.6, h: 0.7 }
const PLATE = { w: 3, d: 1.6, h: 0.25 }
const DOM_SHIFT = 1.6

const CENTRE: Record<NodeId, { x: number; y: number }> = {
  app: { x: 2.8, y: 2.0 },
  counter: { x: 2.5, y: 7.3 },
  sidebar: { x: 5.3, y: 4.5 },
  footer: { x: 8.1, y: 1.7 },
}
const LABEL: Record<NodeId, string> = { app: 'App', counter: 'Counter', sidebar: 'Sidebar', footer: 'memo(Footer)' }
const CHILDREN: NodeId[] = ['counter', 'sidebar', 'footer']
const DOM_OF: Record<DomId, NodeId> = { button: 'counter', aside: 'sidebar', footer: 'footer' }

const corner = (c: { x: number; y: number }, s: { w: number; d: number }) => ({ x: c.x - s.w / 2, y: c.y - s.d / 2, z: 0 })
const domCentre = (id: DomId) => ({ x: CENTRE[DOM_OF[id]].x + DOM_SHIFT, y: CENTRE[DOM_OF[id]].y + DOM_SHIFT })

const toneOf: Record<NodeState, ShadeName> = {
  idle: 'neutral',
  render: 'stack',
  done: 'macro',
  skip: 'micro',
  dirty: 'webapi',
}

const centre = (id: NodeId) => ({ ...CENTRE[id], z: 0 })

export function Scene({ step }: { step: Step }) {
  const { nodes, dom } = step
  const present = (Object.keys(CENTRE) as NodeId[]).filter((id) => nodes[id])

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Component tree. ${present.map((id) => `${LABEL[id]}: ${nodes[id]}`).join(', ') || 'empty'}. DOM: ${
        dom.map((d) => d.text).join(', ') || 'empty'
      }.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />

      {/* Edges first so the blocks cover their ends. */}
      <AnimatePresence>
        {CHILDREN.filter((c) => nodes[c]).map((c) => (
          <IsoLink
            key={`edge-${c}`}
            from={centre('app')}
            to={centre(c)}
            color={nodes[c] === 'render' ? shades.stack.top : shades.neutral.edge}
            active={nodes[c] === 'render'}
          />
        ))}
        {dom.map((d) => (
          <IsoLink
            key={`dom-edge-${d.id}`}
            from={centre(DOM_OF[d.id])}
            to={{ ...domCentre(d.id), z: 0 }}
            color={shades.neutral.edge}
            dashed
          />
        ))}
      </AnimatePresence>

      <AnimatePresence>
        {present.map((id) => {
          const state = nodes[id]!
          return (
            <IsoBlock
              key={`node-${id}`}
              at={corner(CENTRE[id], BLOCK)}
              {...BLOCK}
              tone={toneOf[state]}
              label={LABEL[id]}
              active={state === 'render' || state === 'dirty'}
              enterFrom={id === 'app' ? { x: 0, y: 0, z: 2 } : { x: 0, y: -2, z: 1.5 }}
            />
          )
        })}
      </AnimatePresence>

      <AnimatePresence>
        {dom.map((d) => (
          <IsoBlock
            key={`dom-${d.id}`}
            at={corner(domCentre(d.id), PLATE)}
            {...PLATE}
            tone={d.flash ? 'stack' : 'neutral'}
            label={d.text}
            labelOn="top"
            active={d.flash}
            enterFrom={{ x: 0, y: -2, z: 1 }}
          />
        ))}
      </AnimatePresence>
    </svg>
  )
}
