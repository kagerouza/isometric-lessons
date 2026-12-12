import { AnimatePresence, motion } from 'motion/react'
import { IsoArrow, IsoBlock, IsoGrid, IsoLink, IsoPad, shades, viewBoxFor, type ShadeName } from '../../../iso'
import type { Id, Link, NodeId, RuleId, Step } from './steps'

/*
 * Floor plan (world units), 12 × 8. Light DOM on the left, the shadow tree on the right; the gap at x ≈ 5.9 is the
 * shadow boundary.
 *
 *   document pad      x 0.3..5.6,  y 0.3..7.7
 *     .name rule      x 0.6..5.2,  y 0.6          thin plate
 *     user-card       x 0.6..3.0,  y 1.9..3.0     the host
 *     span / p / em   x 1.4..4.0,  y 3.7 / 5.0 / 6.3   its children, one row each, further forward
 *   shadow pad        x 6.2..11.7, y 0.3..7.7
 *     ::slotted rule  x 6.5..11.5, y 0.6
 *     #shadow         x 6.5..8.9,  y 1.9..3.0
 *     h3              x 6.9..8.9,  y 3.5..4.6
 *     slot name       x 8.9..11.5, y 4.6..5.7     inside the h3, so further forward
 *     slot (default)  x 6.9..9.5,  y 6.2..7.3
 *
 * Assignment arrows run from a light child's right face to its slot's right face; rule arrows start at the end of a
 * rule plate nearer the element. Rows sit close together, so node labels go on the top face.
 */
const COLS = 12
const ROWS = 8
const H = 0.55
const RULE = { d: 0.65, h: 0.22 }

const NODES: Record<NodeId, { x: number; y: number; w: number; label: string; side: 'doc' | 'shadow' }> = {
  host: { x: 0.6, y: 1.9, w: 2.4, label: 'user-card', side: 'doc' },
  span: { x: 1.4, y: 3.7, w: 2.6, label: 'span · name', side: 'doc' },
  p: { x: 1.4, y: 5.0, w: 2.6, label: 'p', side: 'doc' },
  em: { x: 1.4, y: 6.3, w: 2.6, label: 'em', side: 'doc' },
  root: { x: 6.5, y: 1.9, w: 2.4, label: '#shadow', side: 'shadow' },
  h3: { x: 6.9, y: 3.5, w: 2.0, label: 'h3', side: 'shadow' },
  named: { x: 8.9, y: 4.6, w: 2.6, label: 'slot name', side: 'shadow' },
  rest: { x: 6.9, y: 6.2, w: 2.6, label: 'slot', side: 'shadow' },
}
const D = 1.1
const RULES: Record<RuleId, { x: number; y: number; w: number; label: string; side: 'doc' | 'shadow' }> = {
  pageRule: { x: 0.6, y: 0.6, w: 4.6, label: '.name { green }', side: 'doc' },
  slotted: { x: 6.5, y: 0.6, w: 5.0, label: '::slotted(span) red 700', side: 'shadow' },
}
const isRule = (id: Id): id is RuleId => id in RULES

function anchor(id: Id, towardX = Infinity) {
  if (isRule(id)) {
    const r = RULES[id]
    return { x: towardX < r.x ? r.x : r.x + r.w, y: r.y + RULE.d / 2, z: RULE.h }
  }
  const n = NODES[id]
  return { x: n.x + n.w, y: n.y + D / 2, z: H / 2 }
}

export function Scene({ step }: { step: Step }) {
  const { shadow, em, focus, done, labels = {}, arrows } = step
  const tone = (id: Id, side: 'doc' | 'shadow'): ShadeName =>
    focus.includes(id) ? 'stack' : done.includes(id as NodeId) ? 'micro' : side === 'shadow' ? 'macro' : 'neutral'

  const nodeIds = (Object.keys(NODES) as NodeId[])
    .filter((id) => (NODES[id].side === 'shadow' ? shadow : id !== 'em' || em))
    .sort((a, b) => NODES[a].x + NODES[a].y - (NODES[b].x + NODES[b].y))
  const ruleIds = (Object.keys(RULES) as RuleId[]).filter((id) => RULES[id].side === 'doc' || shadow)
  const color = (l: Link) => (l.kind === 'assign' ? shades.micro.left : shades.stack.left)

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.6)}
      className="h-auto w-full"
      role="img"
      aria-label={`user-card has children span, p${em ? ', em' : ''}.${
        shadow ? ' Its shadow tree has a named slot and a default slot.' : ''
      }`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={0.3} y={0.3} w={5.3} d={7.4} tone="neutral" label="light dom" />
      {shadow && (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.26 }}>
          <IsoPad x={6.2} y={0.3} w={5.5} d={7.4} tone="macro" label="shadow root" active />
        </motion.g>
      )}

      <AnimatePresence>
        <IsoLink key="e-host-span" from={{ x: 1.0, y: 2.5 }} to={{ x: 1.8, y: 4.2 }} color={shades.neutral.edge} />
        <IsoLink key="e-host-p" from={{ x: 1.0, y: 2.5 }} to={{ x: 1.8, y: 5.5 }} color={shades.neutral.edge} />
        {em && <IsoLink key="e-host-em" from={{ x: 1.0, y: 2.5 }} to={{ x: 1.8, y: 6.8 }} color={shades.neutral.edge} />}
        {shadow && (
          <IsoLink key="e-host-root" from={{ x: 2.8, y: 2.45 }} to={{ x: 6.7, y: 2.45 }} color={shades.macro.left} dashed />
        )}
        {shadow && <IsoLink key="e-root-h3" from={{ x: 7.0, y: 2.5 }} to={{ x: 7.5, y: 4.0 }} color={shades.macro.left} />}
        {shadow && <IsoLink key="e-h3-slot" from={{ x: 8.0, y: 4.0 }} to={{ x: 9.4, y: 5.1 }} color={shades.macro.left} />}
        {shadow && <IsoLink key="e-root-rest" from={{ x: 7.0, y: 2.5 }} to={{ x: 7.4, y: 6.7 }} color={shades.macro.left} />}
      </AnimatePresence>

      <AnimatePresence>
        {ruleIds.map((id) => {
          const r = RULES[id]
          return (
            <IsoBlock
              key={`rule-${id}`}
              at={{ x: r.x, y: r.y, z: 0 }}
              w={r.w}
              d={RULE.d}
              h={RULE.h}
              tone={tone(id, r.side)}
              label={r.label}
              labelOn="top"
            />
          )
        })}
      </AnimatePresence>

      <AnimatePresence>
        {nodeIds.map((id) => {
          const n = NODES[id]
          return (
            <IsoBlock
              key={`node-${id}`}
              at={{ x: n.x, y: n.y, z: 0 }}
              w={n.w}
              d={D}
              h={H}
              tone={tone(id, n.side)}
              label={labels[id] ?? n.label}
              labelOn="top"
              active={focus.includes(id)}
            />
          )
        })}
      </AnimatePresence>

      <AnimatePresence>
        {arrows.map((l) => {
          const to = anchor(l.to)
          const from = anchor(l.from, to.x)
          return (
            <IsoArrow
              key={`arrow-${l.from}-${l.to}`}
              from={from}
              to={{ ...to, x: to.x + 0.05 }}
              color={color(l)}
              arc={l.kind === 'assign' ? 1.6 : 1.2}
            />
          )
        })}
      </AnimatePresence>
    </svg>
  )
}
