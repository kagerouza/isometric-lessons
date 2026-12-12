import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoLink, IsoPad, IsoRing, shades, viewBoxFor, type ShadeName } from '../../../iso'
import type { PlanNode, Step } from './steps'

/*
 * Floor plan (world units), 13 × 8. The plan tree uses the React course's layout: the root at the back, each deeper
 * level 2.4 further forward along (+1, +1), siblings on the anti-diagonal (±1.9, ∓1.9) so they sit level on screen.
 * A node is a block (its name) with a thin plate in front (estimated → actual rows).
 *
 *   root          x 3.0  y 0.6
 *   depth 1       centre (5.4, 3.0), left (3.5, 4.9), right (7.3, 1.1)
 *   depth 2       under the right child: (9.7, 3.5)
 *   statistics    plate at x 0.3..3.1, y 6.4 (front left), shown once CREATE STATISTICS ran
 */
const COLS = 13
const ROWS = 8
const NODE = { w: 2.8, d: 1.1, h: 0.6 }

const at = (n: PlanNode) => {
  const cx = 3.0 + n.depth * 2.4
  const cy = 0.6 + n.depth * 2.4
  return { x: cx + n.side * 1.9, y: cy - n.side * 1.9 }
}

const TONE: Record<PlanNode['state'], ShadeName> = { rest: 'macro', focus: 'stack', ok: 'micro', wrong: 'webapi' }

/** The parent of a node in these plans: depth 2 hangs off the right child, depth 1 off the root. */
const parentOf = (n: PlanNode, nodes: PlanNode[]) =>
  n.depth === 0 ? undefined : nodes.find((p) => p.depth === n.depth - 1 && (n.depth === 1 || p.side === n.side))

export function Scene({ step }: { step: Step }) {
  const { nodes, stats } = step
  // Back to front: lower x + y first.
  const sorted = [...nodes].sort((a, b) => at(a).x + at(a).y - (at(b).x + at(b).y))

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2)}
      className="h-auto w-full"
      role="img"
      aria-label={
        nodes.length
          ? `Plan: ${nodes.map((n) => `${n.label}, rows ${n.rows.replace('→', 'estimated, actual')}`).join('; ')}`
          : 'No plan yet: users has 10 000 rows, orders 30 000'
      }
    >
      <IsoGrid cols={COLS} rows={ROWS} />

      {nodes.length === 0 && (
        <g>
          <IsoPad x={2.4} y={1.6} w={3.2} d={2} tone="macro" label="users" active />
          <IsoBlock at={{ x: 2.6, y: 2.2, z: 0 }} w={2.8} d={0.8} h={0.2} tone="macro" label="10 000 rows" labelOn="top" />
          <IsoPad x={6.6} y={1.6} w={3.2} d={2} tone="macro" label="orders" active />
          <IsoBlock at={{ x: 6.8, y: 2.2, z: 0 }} w={2.8} d={0.8} h={0.2} tone="macro" label="30 000 rows" labelOn="top" />
        </g>
      )}

      {nodes.map((n) => {
        const p = parentOf(n, nodes)
        if (!p) return null
        const a = at(p)
        const b = at(n)
        return (
          <IsoLink
            key={`link-${n.id}`}
            from={{ x: a.x + NODE.w / 2, y: a.y + NODE.d / 2, z: 0 }}
            to={{ x: b.x + NODE.w / 2, y: b.y + NODE.d / 2, z: 0 }}
            color={shades.macro.left}
          />
        )
      })}

      <AnimatePresence>
        {sorted.map((n) => {
          const p = at(n)
          return (
            <g key={n.id}>
              <IsoBlock
                at={{ x: p.x, y: p.y, z: 0 }}
                w={NODE.w}
                d={NODE.d}
                h={NODE.h}
                tone={TONE[n.state]}
                label={n.label}
                active={n.state === 'focus' || n.state === 'wrong'}
                enterFrom={{ x: 0, y: 0, z: 1.2 }}
                exitTo={{ x: 0, y: 0, z: 1.2 }}
              />
              <IsoBlock
                at={{ x: p.x, y: p.y + NODE.d + 0.15, z: 0 }}
                w={NODE.w}
                d={0.7}
                h={0.15}
                tone={n.state === 'wrong' ? 'webapi' : 'neutral'}
                label={n.rows}
                labelOn="top"
                enterFrom={{ x: 0, y: 0, z: 1.2 }}
                exitTo={{ x: 0, y: 0, z: 1.2 }}
              />
            </g>
          )
        })}
      </AnimatePresence>

      {nodes
        .filter((n) => n.state === 'wrong')
        .map((n) => (
          <IsoRing
            key={`ring-${n.id}`}
            cx={at(n).x + NODE.w / 2}
            cy={at(n).y + 1}
            r={1.7}
            spinning={false}
            tone="alert"
          />
        ))}

      <AnimatePresence>
        {stats && (
          <IsoBlock
            key="stats"
            at={{ x: 0.3, y: 6.4, z: 0 }}
            w={2.8}
            d={0.8}
            h={0.2}
            tone="micro"
            label="city → country"
            labelOn="top"
            enterFrom={{ x: 0, y: 0, z: 1 }}
            exitTo={{ x: 0, y: 0, z: 1 }}
          />
        )}
      </AnimatePresence>
    </svg>
  )
}
