import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoLink, IsoRing, shades, viewBoxFor, type ShadeName } from '../../../iso'
import type { NodeId, NodeState, Step } from './steps'

/*
 * Floor plan (world units), 13 × 12. App sits at the back; its four children sit level on the floor's
 * anti-diagonal (x + 2.7, y − 2.7 each), one level further forward; each child's DOM plate sits in front
 * of it at centre + (1.4, 1.4).
 *
 *   App                              centre (3.2, 2.1)
 *   Total / Sum / Draft / Fresh      centres (1.9, 8.9) / (4.6, 6.2) / (7.3, 3.5) / (10.0, 0.8)
 *   DOM plates                       each child's centre + (1.4, 1.4)
 */
const COLS = 13
const ROWS = 12
const BLOCK = { w: 3, d: 1.4, h: 0.7 }
const PLATE = { w: 3, d: 0.9, h: 0.25 }
const DOM_SHIFT = 1.4

const APP = { x: 3.2, y: 2.1 }
const CENTRE: Record<NodeId, { x: number; y: number }> = {
  total: { x: 1.9, y: 8.9 },
  sum: { x: 4.6, y: 6.2 },
  draft: { x: 7.3, y: 3.5 },
  fresh: { x: 10.0, y: 0.8 },
}
const NAME: Record<NodeId, string> = { total: 'Total', sum: 'Sum', draft: 'Draft', fresh: 'Fresh' }
// Back to front (x + y grows toward the viewer; all four share x + y, so paint right to left on screen).
const ORDER: NodeId[] = ['fresh', 'draft', 'sum', 'total']

const toneOf: Record<NodeState, ShadeName> = { idle: 'neutral', render: 'stack', done: 'macro', dirty: 'webapi' }

const corner = (c: { x: number; y: number }, s: { w: number; d: number }) => ({ x: c.x - s.w / 2, y: c.y - s.d / 2, z: 0 })
const domCentre = (id: NodeId) => ({ x: CENTRE[id].x + DOM_SHIFT, y: CENTRE[id].y + DOM_SHIFT })

export function Scene({ step }: { step: Step }) {
  const { app, nodes, dom, freshKey } = step
  const present = ORDER.filter((id) => nodes[id])
  const label = (id: NodeId) => {
    const c = nodes[id]?.count ?? 0
    const name = id === 'fresh' ? `Fresh(${freshKey})` : NAME[id]
    return c > 0 ? `${name} #${c}` : name
  }
  const blockKey = (id: NodeId) => (id === 'fresh' ? `node-fresh-${freshKey}` : `node-${id}`)

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2)}
      className="h-auto w-full"
      role="img"
      aria-label={`App ${app}. ${present
        .map((id) => `${label(id)} ${nodes[id]!.state}${dom[id] ? `, screen ${dom[id]!.text}${dom[id]!.stale ? ' (stale)' : ''}` : ''}`)
        .join('; ')}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />

      {/* Edges and alert rings first so blocks and plates cover them. */}
      {present.map((id) => (
        <IsoLink
          key={`edge-${id}`}
          from={{ ...APP, z: 0 }}
          to={{ ...CENTRE[id], z: 0 }}
          color={nodes[id]!.state === 'render' ? shades.stack.top : shades.neutral.edge}
          active={nodes[id]!.state === 'render'}
        />
      ))}
      {present
        .filter((id) => dom[id])
        .map((id) => (
          <IsoLink key={`dom-edge-${id}`} from={{ ...CENTRE[id], z: 0 }} to={{ ...domCentre(id), z: 0 }} color={shades.neutral.edge} dashed />
        ))}
      {present
        .filter((id) => dom[id]?.stale)
        .map((id) => (
          <IsoRing key={`ring-${id}`} cx={domCentre(id).x} cy={domCentre(id).y} r={1.65} spinning tone="alert" />
        ))}

      <IsoBlock at={corner(APP, BLOCK)} {...BLOCK} tone={toneOf[app]} label="App" active={app === 'render'} />

      <AnimatePresence>
        {present.map((id) => {
          const state = nodes[id]!.state
          return (
            <IsoBlock
              key={blockKey(id)}
              at={corner(CENTRE[id], BLOCK)}
              {...BLOCK}
              tone={toneOf[state]}
              label={label(id)}
              active={state === 'render' || state === 'dirty'}
              enterFrom={{ x: 0, y: -2, z: 1.5 }}
              exitTo={{ x: 0, y: 0, z: -1 }}
            />
          )
        })}
      </AnimatePresence>

      <AnimatePresence>
        {present
          .filter((id) => dom[id])
          .map((id) => {
            const d = dom[id]!
            return (
              <IsoBlock
                key={`dom-${id}-${d.text}`}
                at={corner(domCentre(id), PLATE)}
                {...PLATE}
                tone={d.flash ? 'stack' : d.stale ? 'webapi' : 'neutral'}
                label={d.text}
                labelOn="top"
                active={d.flash}
                enterFrom={{ x: 0, y: -1.5, z: 1 }}
              />
            )
          })}
      </AnimatePresence>
    </svg>
  )
}
