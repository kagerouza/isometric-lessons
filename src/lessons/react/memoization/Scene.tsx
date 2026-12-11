import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoLink, IsoPad, shades, viewBoxFor, type ShadeName } from '../../../iso'
import type { NodeId, NodeState, PropState, SlotId, SlotState, Step } from './steps'

/*
 * Floor plan (world units).
 *
 *   hook cache pad   x 4.6..11.2, y 0..1.8   useMemo slot (x 4.8), useCallback slot (x 8.0)
 *   App              centre (1.9, 1.4)
 *   Stable / Inline  centres (2.6, 6.6) / (5.6, 3.6): siblings on the anti-diagonal (x + y = 9.2),
 *                    one level in front of App
 *   onPick plates    each child's centre + (1.5, 1.5): the prop that memo compares
 */
const COLS = 11.4
const ROWS = 9
const BLOCK = { w: 3, d: 1.6, h: 0.7 }
const SLOT = { w: 3, d: 1.4, h: 0.5 }
const PLATE = { w: 3, d: 1.2, h: 0.25 }
const PROP_SHIFT = 1.5

const CACHE = { x: 4.6, y: 0, w: 6.6, d: 1.8 }
const SLOT_AT: Record<SlotId, { x: number; y: number; z: number }> = {
  memo: { x: 4.8, y: 0.2, z: 0 },
  cb: { x: 8.0, y: 0.2, z: 0 },
}
const CENTRE: Record<NodeId, { x: number; y: number }> = {
  app: { x: 1.9, y: 1.4 },
  stable: { x: 2.6, y: 6.6 },
  inline: { x: 5.6, y: 3.6 },
}
const LABEL: Record<NodeId, string> = { app: 'App', stable: 'memo(Stable)', inline: 'memo(Inline)' }
const CHILDREN = ['stable', 'inline'] as const

const nodeTone: Record<NodeState, ShadeName> = { idle: 'neutral', render: 'stack', done: 'macro', skip: 'micro', dirty: 'webapi' }
const slotTone: Record<SlotState, ShadeName> = { compute: 'stack', reused: 'micro', idle: 'neutral' }
const propTone: Record<PropState, ShadeName> = { new: 'stack', same: 'micro', idle: 'neutral' }

const corner = (c: { x: number; y: number }, s: { w: number; d: number }) => ({ x: c.x - s.w / 2, y: c.y - s.d / 2, z: 0 })
const propCentre = (id: 'stable' | 'inline') => ({ x: CENTRE[id].x + PROP_SHIFT, y: CENTRE[id].y + PROP_SHIFT })
const floorAt = (c: { x: number; y: number }) => ({ ...c, z: 0 })

export function Scene({ step }: { step: Step }) {
  const { nodes, slots, props } = step
  const present = (Object.keys(CENTRE) as NodeId[]).filter((id) => nodes[id])
  const slotIds = (['memo', 'cb'] as SlotId[]).filter((id) => slots[id])

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Component tree: ${present.map((id) => `${LABEL[id]} ${nodes[id]}`).join(', ') || 'empty'}. Hook cache: ${
        slotIds.map((id) => `${slots[id]!.label} ${slots[id]!.state}`).join(', ') || 'empty'
      }. Props: ${CHILDREN.filter((c) => props[c]).map((c) => `${LABEL[c]} ${props[c]!.label} ${props[c]!.state}`).join(', ') || 'none'}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad {...CACHE} tone="neutral" label="hook cache" active={slotIds.some((id) => slots[id]!.state !== 'idle')} />

      <AnimatePresence>
        {CHILDREN.filter((c) => nodes[c]).map((c) => (
          <IsoLink
            key={`edge-${c}`}
            from={floorAt(CENTRE.app)}
            to={floorAt(CENTRE[c])}
            color={nodes[c] === 'render' ? shades.stack.top : shades.neutral.edge}
            active={nodes[c] === 'render'}
          />
        ))}
        {CHILDREN.filter((c) => props[c]).map((c) => (
          <IsoLink key={`prop-edge-${c}`} from={floorAt(CENTRE[c])} to={floorAt(propCentre(c))} color={shades.neutral.edge} dashed />
        ))}
      </AnimatePresence>

      <AnimatePresence>
        {slotIds.map((id) => (
          <IsoBlock
            key={`slot-${id}`}
            at={SLOT_AT[id]}
            {...SLOT}
            tone={slotTone[slots[id]!.state]}
            label={slots[id]!.label}
            active={slots[id]!.state !== 'idle'}
            enterFrom={{ x: -3, y: 0, z: 1.5 }}
          />
        ))}
      </AnimatePresence>

      <AnimatePresence>
        {present.map((id) => (
          <IsoBlock
            key={`node-${id}`}
            at={corner(CENTRE[id], BLOCK)}
            {...BLOCK}
            tone={nodeTone[nodes[id]!]}
            label={LABEL[id]}
            active={nodes[id] === 'render' || nodes[id] === 'dirty'}
            enterFrom={id === 'app' ? { x: 0, y: 0, z: 2 } : { x: 0, y: -2, z: 1.5 }}
          />
        ))}
      </AnimatePresence>

      <AnimatePresence>
        {CHILDREN.filter((c) => props[c]).map((c) => (
          <IsoBlock
            key={`prop-${c}`}
            at={corner(propCentre(c), PLATE)}
            {...PLATE}
            tone={propTone[props[c]!.state]}
            label={props[c]!.label}
            labelOn="top"
            active={props[c]!.state === 'new'}
            enterFrom={{ x: 0, y: -2, z: 1 }}
          />
        ))}
      </AnimatePresence>
    </svg>
  )
}
