import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoLink, shades, viewBoxFor, type ShadeName } from '../../../iso'
import type { DomId, DomState, NodeId, NodeState, Step } from './steps'

/*
 * Floor plan (world units), 12 × 8. Components on the tree's levels (+2.2, +2.2 per level, siblings
 * on the anti-diagonal); each DOM node sits in front of whatever produced it.
 *
 *   phase plate (back right)   x 7.6..11.2, y 0.3..1.0
 *   App                        centre (2.6, 2.2)
 *   <button> (DOM)             centre (3.4, 5.8), onClick plate just in front (y 6.7..7.3)
 *   Suspense                   centre (6.2, 3.0)
 *   Where                      centre (8.4, 5.2)
 *   <p> (DOM)                  centre (10.0, 6.8)
 */
const COLS = 12
const ROWS = 8
const BLOCK = { w: 3, d: 1.4, h: 0.7 }
const DOM_BLOCK = { w: 3, d: 1.4, h: 0.4 }

const CENTRE: Record<NodeId, { x: number; y: number }> = {
  app: { x: 2.6, y: 2.2 },
  suspense: { x: 6.2, y: 3.0 },
  where: { x: 8.4, y: 5.2 },
}
const DOM_CENTRE: Record<DomId, { x: number; y: number }> = {
  button: { x: 3.4, y: 5.8 },
  p: { x: 10.0, y: 6.8 },
}
const LABEL: Record<NodeId, string> = { app: 'App', suspense: 'Suspense', where: 'Where' }
const PARENT: Partial<Record<NodeId, NodeId>> = { suspense: 'app', where: 'suspense' }
const DOM_OWNER: Record<DomId, NodeId> = { button: 'app', p: 'where' }

const nodeTone: Record<NodeState, ShadeName> = { idle: 'neutral', render: 'stack', done: 'macro', failed: 'webapi' }
const domTone: Record<DomState, ShadeName> = { html: 'neutral', claimed: 'micro', mismatch: 'webapi', fresh: 'macro' }

const corner = (c: { x: number; y: number }, s: { w: number; d: number }) => ({ x: c.x - s.w / 2, y: c.y - s.d / 2, z: 0 })

export function Scene({ step }: { step: Step }) {
  const { nodes, dom, phase, listener } = step
  const nodeIds = (Object.keys(CENTRE) as NodeId[]).filter((id) => nodes[id])
  const domIds = (Object.keys(DOM_CENTRE) as DomId[]).filter((id) => dom[id])
  const p = dom.p

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2)}
      className="h-auto w-full"
      role="img"
      aria-label={`${phase}. Components: ${nodeIds.map((id) => `${LABEL[id]} ${nodes[id]}`).join(', ') || 'none'}. DOM: ${
        domIds.map((id) => `${dom[id]!.text} ${dom[id]!.state}`).join(', ') || 'empty'
      }.${listener ? ' onClick attached.' : ''}`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />

      <IsoBlock
        at={{ x: 7.6, y: 0.3, z: 0 }}
        w={3.6}
        d={0.7}
        h={0.25}
        tone={phase === 'server render' ? 'stack' : 'neutral'}
        label={phase === 'HTML only' ? 'browser: HTML' : phase}
        labelOn="top"
        active={phase === 'hydrating'}
      />

      {/* Edges: component tree, then dashed owner → DOM links. */}
      <AnimatePresence>
        {nodeIds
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
        {domIds
          .filter((id) => nodes[DOM_OWNER[id]])
          .map((id) => (
            <IsoLink
              key={`dom-edge-${id}`}
              from={{ ...CENTRE[DOM_OWNER[id]], z: 0 }}
              to={{ ...DOM_CENTRE[id], z: 0 }}
              color={dom[id]!.state === 'mismatch' ? shades.webapi.left : shades.neutral.edge}
              dashed
            />
          ))}
      </AnimatePresence>

      {/* Back to front: App, Suspense, button, Where, onClick, p. */}
      <AnimatePresence>
        {nodes.app && (
          <IsoBlock
            key="node-app"
            at={corner(CENTRE.app, BLOCK)}
            {...BLOCK}
            tone={nodeTone[nodes.app]}
            label={LABEL.app}
            active={nodes.app === 'render'}
            enterFrom={{ x: 0, y: 0, z: 2 }}
          />
        )}
        {nodes.suspense && (
          <IsoBlock
            key="node-suspense"
            at={corner(CENTRE.suspense, BLOCK)}
            {...BLOCK}
            tone={nodeTone[nodes.suspense]}
            label={LABEL.suspense}
            active={nodes.suspense === 'render'}
            enterFrom={{ x: 0, y: -2, z: 1.5 }}
          />
        )}
        {dom.button && (
          <IsoBlock
            key="dom-button"
            at={corner(DOM_CENTRE.button, DOM_BLOCK)}
            {...DOM_BLOCK}
            tone={domTone[dom.button.state]}
            label={dom.button.text}
            labelOn="top"
            active={dom.button.flash}
            enterFrom={{ x: 0, y: -1.5, z: 1 }}
          />
        )}
        {nodes.where && (
          <IsoBlock
            key="node-where"
            at={corner(CENTRE.where, BLOCK)}
            {...BLOCK}
            tone={nodeTone[nodes.where]}
            label={LABEL.where}
            active={nodes.where === 'render'}
            enterFrom={{ x: 0, y: -2, z: 1.5 }}
          />
        )}
        {listener && (
          <IsoBlock
            key="listener"
            at={{ x: 1.9, y: 6.7, z: 0 }}
            w={3}
            d={0.6}
            h={0.2}
            tone="micro"
            label="onClick"
            labelOn="top"
            enterFrom={{ x: 0, y: -1, z: 1 }}
          />
        )}
        {p && (
          <IsoBlock
            key={`dom-p-${p.state === 'fresh' ? 'new' : 'server'}`}
            at={corner(DOM_CENTRE.p, DOM_BLOCK)}
            {...DOM_BLOCK}
            tone={domTone[p.state]}
            label={p.text}
            labelOn="top"
            active={p.flash}
            enterFrom={{ x: 0, y: -1.5, z: 1 }}
            exitTo={{ x: 1.5, y: 0, z: 1 }}
          />
        )}
      </AnimatePresence>
    </svg>
  )
}
