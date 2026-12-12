import { AnimatePresence, motion } from 'motion/react'
import { IsoArrow, IsoBlock, IsoGrid, IsoLink, IsoRing, shades, viewBoxFor, type ShadeName } from '../../../iso'
import type { NodeState, Step } from './steps'

/*
 * Floor plan (world units), 13 × 8.
 *
 * The balanced tree uses the React course's layout: a node at screen offset u and level v sits at
 * x = (v + u) / 2 + 1.0, y = (v − u) / 2 + 0.8 (siblings share a screen height, deeper levels sit lower).
 *   mixed tree     levels v = 0, 3.2, 6.4; u from −4.8 to 4.8      x 0.3..7.3, y 0.3..6.9
 *   missing slot   60's empty right child, v = 9.6, u = 2.4        centre (7.0, 4.4)
 *   sorted chain   every key the right child of the one before: centres x 1.0 + 1.8k, y 3.2
 *   op plate       x 8.0..13.0, y 0.2..1.0   the operation and this step's comparison
 *   counter        x 7.8..12.8, y 6.2..7.0   size and height, or steps taken
 */
const COLS = 13
const ROWS = 8
const NODE = { w: 1.4, d: 1.0, h: 0.7 }
const LEVEL = 3.2

const MIXED: Record<number, { u: number; level: number; parent?: number }> = {
  50: { u: 0, level: 0 },
  30: { u: -3.2, level: 1, parent: 50 },
  70: { u: 3.2, level: 1, parent: 50 },
  20: { u: -4.8, level: 2, parent: 30 },
  40: { u: -1.6, level: 2, parent: 30 },
  60: { u: 1.6, level: 2, parent: 70 },
  80: { u: 4.8, level: 2, parent: 70 },
}
const tree = (u: number, level: number) => {
  const v = level * LEVEL
  return { x: (v + u) / 2 + 1.0, y: (v - u) / 2 + 0.8 }
}
const MISSING = tree(2.4, 3)

const centre = (kind: Step['tree'], key: number) =>
  kind === 'mixed' ? tree(MIXED[key].u, MIXED[key].level) : { x: 1.0 + 1.8 * (key / 10 - 1), y: 3.2 }
const parentOf = (kind: Step['tree'], key: number) => (kind === 'mixed' ? MIXED[key].parent : key > 10 ? key - 10 : undefined)

const TONE: Record<NodeState, ShadeName> = {
  idle: 'macro',
  path: 'neutral',
  visit: 'stack',
  added: 'micro',
  found: 'micro',
  cost: 'webapi',
}

export function Scene({ step }: { step: Step }) {
  const { tree: kind, nodes, op, missing, counter } = step
  const keys = Object.keys(nodes).map(Number)
  const painted = [...keys].sort((a, b) => {
    const p = centre(kind, a)
    const q = centre(kind, b)
    return p.x + p.y - (q.x + q.y)
  })
  const visit = keys.find((k) => nodes[k] === 'visit')
  const v = visit === undefined ? undefined : centre(kind, visit)

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.4)}
      className="h-auto w-full"
      role="img"
      aria-label={`Binary search tree from ${kind} input: ${keys.map((k) => `${k} ${nodes[k]}`).join(', ')}.${
        op ? ` ${op}.` : ''
      } ${counter}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />

      <AnimatePresence>
        {keys
          .filter((k) => parentOf(kind, k) !== undefined && nodes[parentOf(kind, k) as number])
          .map((k) => {
            const p = parentOf(kind, k) as number
            const walked = nodes[k] !== 'idle' && nodes[k] !== 'added' && nodes[p] !== 'idle'
            return (
              <IsoLink
                key={`${kind}-edge-${k}`}
                from={{ ...centre(kind, p), z: 0 }}
                to={{ ...centre(kind, k), z: 0 }}
                color={walked ? shades.stack.top : shades.neutral.edge}
                active={walked}
              />
            )
          })}
        {missing && (
          <IsoLink key="edge-missing" from={{ ...centre('mixed', 60), z: 0 }} to={{ ...MISSING, z: 0 }} color={shades.webapi.left} dashed />
        )}
      </AnimatePresence>

      {missing && (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <IsoRing cx={MISSING.x} cy={MISSING.y} r={0.6} spinning={false} tone="alert" label="null" />
        </motion.g>
      )}

      <AnimatePresence>
        {op && <IsoBlock key="op" at={{ x: 8.0, y: 0.2, z: 0 }} w={5} d={0.8} h={0.4} tone="neutral" label={op} />}
      </AnimatePresence>

      <AnimatePresence>
        {painted.map((k) => {
          const c = centre(kind, k)
          return (
            <IsoBlock
              key={`${kind}-${k}`}
              at={{ x: c.x - NODE.w / 2, y: c.y - NODE.d / 2, z: 0 }}
              w={NODE.w}
              d={NODE.d}
              h={NODE.h}
              tone={TONE[nodes[k]]}
              label={String(k)}
              active={nodes[k] === 'visit' || nodes[k] === 'found' || nodes[k] === 'added'}
            />
          )
        })}
      </AnimatePresence>

      <IsoBlock key="counter" at={{ x: 7.8, y: 6.2, z: 0 }} w={5} d={0.8} h={0.35} tone="neutral" label={counter} />

      <AnimatePresence>
        {v && (
          <IsoArrow
            key={`cmp-${kind}-${visit}-${op}`}
            from={{ x: 9.2, y: 1.0, z: 0.4 }}
            to={{ x: v.x + NODE.w / 2 + 0.05, y: v.y, z: NODE.h / 2 }}
            color={shades.stack.left}
            arc={1.4}
          />
        )}
      </AnimatePresence>
    </svg>
  )
}
