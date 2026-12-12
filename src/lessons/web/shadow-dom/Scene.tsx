import { AnimatePresence, motion } from 'motion/react'
import { IsoArrow, IsoBlock, IsoGrid, IsoLink, IsoPad, IsoRing, shades, viewBoxFor, type ShadeName } from '../../../iso'
import type { Id, Link, NodeId, RuleId, Step } from './steps'

/*
 * Floor plan (world units), 12 × 8. The document on the left, the shadow tree on the right; the gap between the two
 * pads (x ≈ 5.9) is the shadow boundary.
 *
 *   document pad     x 0.3..5.6,  y 0.3..7.7
 *     page rules     x 0.6..5.2,  y 0.6 / 1.4 / 2.2   thin plates, one rule each
 *     document       x 0.6..3.0,  y 3.4..4.6          tree root at the back
 *     x-card (host)  x 3.1..5.5,  y 3.9..5.1          children on the anti-diagonal, further forward
 *     p              x 0.6..3.0,  y 6.0..7.2
 *   shadow pad       x 6.2..11.7, y 0.3..7.7
 *     shadow rules   x 6.5..11.1, y 0.6 / 1.4
 *     #shadow (root) x 6.5..8.9,  y 3.4..4.6
 *     h3             x 9.0..11.4, y 3.9..5.1
 *     p              x 6.5..8.9,  y 6.0..7.2
 *
 * Arrows end on a block's right face so they never cover the label on its front face.
 */
const COLS = 12
const ROWS = 8
const NODE = { w: 2.4, d: 1.2, h: 0.55 }
const RULE = { w: 4.6, d: 0.65, h: 0.22 }
const BORDER_X = 5.9

const NODES: Record<NodeId, { x: number; y: number; label: string; side: 'doc' | 'shadow' }> = {
  doc: { x: 0.6, y: 3.4, label: 'document', side: 'doc' },
  host: { x: 3.1, y: 3.9, label: 'x-card', side: 'doc' },
  outerP: { x: 0.6, y: 6.0, label: 'p', side: 'doc' },
  root: { x: 6.5, y: 3.4, label: '#shadow', side: 'shadow' },
  title: { x: 9.0, y: 3.9, label: 'h3 · part', side: 'shadow' },
  innerP: { x: 6.5, y: 6.0, label: 'p', side: 'shadow' },
}
const RULES: Record<RuleId, { x: number; y: number; label: string; side: 'doc' | 'shadow' }> = {
  pRule: { x: 0.6, y: 0.6, label: 'p { red; bold }', side: 'doc' },
  hostRule: { x: 0.6, y: 1.4, label: 'x-card { navy }', side: 'doc' },
  partRule: { x: 0.6, y: 2.2, label: '::part(title) { green }', side: 'doc' },
  sHost: { x: 6.5, y: 0.6, label: ':host { block; teal }', side: 'shadow' },
  sP: { x: 6.5, y: 1.4, label: 'p { italic }', side: 'shadow' },
}
const isRule = (id: Id): id is RuleId => id in RULES

/**
 * Where an arrow leaves from or lands on: a node's right face, or the end of a rule plate nearer the target (the left
 * end when the target lies to its left, so the arrow never crosses the rule labels beside it).
 */
function anchor(id: Id, towardX = Infinity) {
  if (isRule(id)) {
    const r = RULES[id]
    return { x: towardX < r.x ? r.x : r.x + RULE.w, y: r.y + RULE.d / 2, z: RULE.h }
  }
  const n = NODES[id]
  return { x: n.x + NODE.w, y: n.y + NODE.d / 2, z: NODE.h / 2 }
}

export function Scene({ step }: { step: Step }) {
  const { shadow, focus, done, labels = {}, arrows, blocked, scope } = step
  const tone = (id: Id, side: 'doc' | 'shadow'): ShadeName =>
    focus.includes(id) ? 'stack' : done.includes(id as NodeId) ? 'micro' : side === 'shadow' ? 'macro' : 'neutral'
  const visible = (side: 'doc' | 'shadow', id: Id) =>
    side === 'doc' || (shadow === 1 ? id === 'root' : shadow === 2)
  const dim = (side: 'doc' | 'shadow') => scope === 'document' && side === 'shadow'

  const nodeIds = (Object.keys(NODES) as NodeId[]).filter((id) => visible(NODES[id].side, id))
  // Back to front: lower x + y first.
  nodeIds.sort((a, b) => NODES[a].x + NODES[a].y - (NODES[b].x + NODES[b].y))
  const ruleIds = (Object.keys(RULES) as RuleId[]).filter((id) => visible(RULES[id].side, id))

  const arrowColor = (l: Link) => (l.kind === 'inherit' ? shades.micro.left : shades.stack.left)
  const hostA = anchor('host')
  const rootN = NODES.root

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.6)}
      className="h-auto w-full"
      role="img"
      aria-label={`Document tree with document, p and x-card${
        shadow ? '; x-card hosts a shadow root' : ''
      }${shadow === 2 ? ' holding p and h3' : ''}.${blocked ? ' A page rule stops at the shadow boundary.' : ''}`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={0.3} y={0.3} w={5.3} d={7.4} tone="neutral" label="document" active={scope === 'document'} />
      {shadow > 0 && (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: dim('shadow') ? 0.35 : 1 }} transition={{ duration: 0.26 }}>
          <IsoPad x={6.2} y={0.3} w={5.5} d={7.4} tone="macro" label="shadow root" active={!scope} />
        </motion.g>
      )}

      {/* Tree edges first, so blocks cover their ends. */}
      <AnimatePresence>
        <IsoLink key="e-doc-host" from={{ x: 1.8, y: 4.0 }} to={{ x: 4.3, y: 4.5 }} color={shades.neutral.edge} />
        <IsoLink key="e-doc-p" from={{ x: 1.8, y: 4.0 }} to={{ x: 1.8, y: 6.6 }} color={shades.neutral.edge} />
        {shadow > 0 && (
          <IsoLink
            key="e-host-root"
            from={{ x: hostA.x - 0.2, y: hostA.y }}
            to={{ x: rootN.x + 0.2, y: rootN.y + NODE.d / 2 }}
            color={shades.macro.left}
            dashed
            active={focus.includes('root')}
          />
        )}
        {shadow === 2 && (
          <IsoLink key="e-root-p" from={{ x: 7.7, y: 4.0 }} to={{ x: 7.7, y: 6.6 }} color={shades.macro.left} />
        )}
        {shadow === 2 && (
          <IsoLink key="e-root-h3" from={{ x: 7.7, y: 4.0 }} to={{ x: 10.2, y: 4.5 }} color={shades.macro.left} />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {ruleIds.map((id) => {
          const r = RULES[id]
          return (
            <motion.g key={`rule-${id}`} animate={{ opacity: dim(r.side) ? 0.35 : 1 }}>
              <IsoBlock
                at={{ x: r.x, y: r.y, z: 0 }}
                w={RULE.w}
                d={RULE.d}
                h={RULE.h}
                tone={tone(id, r.side)}
                label={r.label}
                labelOn="top"
                active={focus.includes(id)}
              />
            </motion.g>
          )
        })}
      </AnimatePresence>

      <AnimatePresence>
        {nodeIds.map((id) => {
          const n = NODES[id]
          return (
            <motion.g key={`node-${id}`} animate={{ opacity: dim(n.side) ? 0.35 : 1 }}>
              <IsoBlock
                at={{ x: n.x, y: n.y, z: 0 }}
                w={NODE.w}
                d={NODE.d}
                h={NODE.h}
                tone={tone(id, n.side)}
                label={labels[id] ?? n.label}
                active={focus.includes(id)}
              />
            </motion.g>
          )
        })}
      </AnimatePresence>

      {blocked && <IsoRing cx={BORDER_X} cy={6.6} r={0.45} spinning={false} tone="alert" />}

      <AnimatePresence>
        {arrows.map((l) => {
          const to = l.to === 'border' ? { x: BORDER_X - 0.35, y: 6.6, z: 0.3 } : anchor(l.to)
          const from = anchor(l.from, to.x)
          return (
            <IsoArrow
              key={`arrow-${l.from}-${l.to}`}
              from={from}
              to={{ ...to, x: to.x + 0.05 }}
              color={arrowColor(l)}
              arc={l.kind === 'inherit' ? 0.8 : 1.4}
            />
          )
        })}
      </AnimatePresence>
    </svg>
  )
}
