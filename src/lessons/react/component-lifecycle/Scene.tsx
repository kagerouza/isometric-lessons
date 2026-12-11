import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoLink, IsoPad, depth, shades, viewBoxFor, type ShadeName } from '../../../iso'
import type { DomId, FxState, NodeId, NodeState, Step } from './steps'

/*
 * Floor plan (world units). App at the back, Child one level forward (larger x + y). Each component
 * carries its effect as a small block on its right (+x) side. DOM plates sit in front of their owner.
 * The phase pad in the back-right corner names the stage of the life: mount, update, unmount.
 *
 *   App block      centre (2.6, 2.0)   w 3, d 1.6     App effect    x 4.4..6.1, y 1.4..2.6
 *   Child block    centre (5.4, 5.0)                  Child effect  x 7.2..8.9, y 4.4..5.6
 *   <button> plate centre (2.0, 5.6)                  <p> plate     centre (7.0, 6.8)
 *   phase pad      x 6.6..9.6, y 0.3..2.4             floor         10 × 8
 */
const COLS = 10
const ROWS = 8
const BLOCK = { w: 3, d: 1.6, h: 0.7 }
const FX = { w: 1.7, d: 1.2, h: 0.5 }
const PLATE = { w: 3, d: 1.6, h: 0.25 }

const CENTRE: Record<NodeId, { x: number; y: number }> = {
  app: { x: 2.6, y: 2.0 },
  child: { x: 5.4, y: 5.0 },
}
const LABEL: Record<NodeId, string> = { app: 'App', child: 'Child' }
const DOM_CENTRE: Record<DomId, { x: number; y: number }> = {
  button: { x: 2.0, y: 5.6 },
  p: { x: 7.0, y: 6.8 },
}
const DOM_OWNER: Record<DomId, NodeId> = { button: 'app', p: 'child' }

const corner = (c: { x: number; y: number }, s: { w: number; d: number }) => ({ x: c.x - s.w / 2, y: c.y - s.d / 2, z: 0 })
const fxAt = (id: NodeId) => ({ x: CENTRE[id].x + BLOCK.w / 2 + 0.3, y: CENTRE[id].y - FX.d / 2, z: 0 })
const centre = (c: { x: number; y: number }) => ({ ...c, z: 0 })

const nodeTone: Record<NodeState, ShadeName> = { idle: 'neutral', render: 'stack', done: 'macro', dirty: 'webapi' }
const fxTone: Record<FxState, ShadeName> = { wait: 'neutral', run: 'stack', cleanup: 'stack', live: 'micro' }

type Item =
  | { kind: 'node'; id: NodeId; d: number }
  | { kind: 'fx'; id: NodeId; d: number }
  | { kind: 'dom'; id: DomId; text: string; flash?: boolean; d: number }

export function Scene({ step }: { step: Step }) {
  const { nodes, fx, dom } = step
  const present = (Object.keys(CENTRE) as NodeId[]).filter((id) => nodes[id])

  const items: Item[] = [
    ...present.map((id) => ({ kind: 'node' as const, id, d: depth(CENTRE[id]) })),
    ...present.filter((id) => fx[id]).map((id) => ({ kind: 'fx' as const, id, d: depth(fxAt(id)) + 1 })),
    ...dom.map((x) => ({ kind: 'dom' as const, ...x, d: depth(DOM_CENTRE[x.id]) })),
  ].sort((a, b) => a.d - b.d)

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Phase: ${step.phase}. ${present.map((id) => `${LABEL[id]}: ${nodes[id]}, effect ${fx[id] ?? 'none'}`).join('; ') || 'Nothing mounted'}. DOM: ${
        dom.map((d) => d.text).join(', ') || 'empty'
      }.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={6.6} y={0.3} w={3} d={2.1} tone="neutral" label={step.phase} active />

      <AnimatePresence>
        {nodes.child && (
          <IsoLink
            key="edge-child"
            from={centre(CENTRE.app)}
            to={centre(CENTRE.child)}
            color={nodes.child === 'render' ? shades.stack.top : shades.neutral.edge}
            active={nodes.child === 'render'}
          />
        )}
        {dom.map((d) => (
          <IsoLink
            key={`dom-edge-${d.id}`}
            from={centre(CENTRE[DOM_OWNER[d.id]])}
            to={centre(DOM_CENTRE[d.id])}
            color={shades.neutral.edge}
            dashed
          />
        ))}
      </AnimatePresence>

      <AnimatePresence>
        {items.map((it) => {
          if (it.kind === 'node') {
            const s = nodes[it.id]!
            return (
              <IsoBlock
                key={`node-${it.id}`}
                at={corner(CENTRE[it.id], BLOCK)}
                {...BLOCK}
                tone={nodeTone[s]}
                label={LABEL[it.id]}
                active={s === 'render' || s === 'dirty'}
                enterFrom={{ x: 0, y: 0, z: 2 }}
                exitTo={{ x: 0, y: 0, z: -1 }}
              />
            )
          }
          if (it.kind === 'fx') {
            const s = fx[it.id]!
            return (
              <IsoBlock
                key={`fx-${it.id}`}
                at={fxAt(it.id)}
                {...FX}
                tone={fxTone[s]}
                label={s === 'cleanup' ? 'cleanup' : 'effect'}
                active={s === 'run' || s === 'cleanup'}
                enterFrom={{ x: 0, y: 0, z: 1.5 }}
                exitTo={{ x: 0, y: 0, z: -1 }}
              />
            )
          }
          return (
            <IsoBlock
              key={`dom-${it.id}`}
              at={corner(DOM_CENTRE[it.id], PLATE)}
              {...PLATE}
              tone={it.flash ? 'stack' : 'neutral'}
              label={it.text}
              labelOn="top"
              active={it.flash}
              enterFrom={{ x: 0, y: -2, z: 1 }}
              exitTo={{ x: 0, y: 1, z: -1 }}
            />
          )
        })}
      </AnimatePresence>
    </svg>
  )
}
