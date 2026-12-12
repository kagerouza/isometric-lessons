import { AnimatePresence, motion } from 'motion/react'
import { IsoArrow, IsoBlock, IsoGrid, IsoLink, IsoPad, IsoRing, shades, viewBoxFor, type ShadeName } from '../../../iso'
import type { NodeId, Stage, Step } from './steps'

/*
 * Floor plan (world units), 11 × 7. The DOM tree on the left, drawn like a file tree (each level one step
 * further forward and to the right), each element showing its computed --gap. On the right, one
 * declaration of the element in focus going from cascade winner to computed value.
 *
 *   DOM tree         x 0.2..5.4,  y 0.2..5.6
 *     html           x 0.4..4.0,  y 0.4..1.4
 *     card           x 0.9..4.5,  y 1.8..2.8
 *     item, bad      x 1.4..5.0,  y 3.2..4.2 and 4.6..5.6   (siblings, both children of card)
 *   declaration      x 5.8..10.8
 *     declared       y 0.2..1.7   (two plates when the cascade drops one)
 *     var() replaced y 2.6..4.1   (an alert ring when the result is invalid)
 *     computed       y 5.0..6.5
 *
 * All plates are thin (labels on the top face: ~16 chars on the 3.6-wide tree plates, ~20 on the 4.6-wide
 * declaration plates). Only the inheritance arrow rises.
 */
const COLS = 11
const ROWS = 7
const W = 3.6
const D = 1.0

const NODE: Record<NodeId, { x: number; y: number }> = {
  html: { x: 0.4, y: 0.4 },
  card: { x: 0.9, y: 1.8 },
  item: { x: 1.4, y: 3.2 },
  bad: { x: 1.4, y: 4.6 },
}
const ORDER: NodeId[] = ['html', 'card', 'item', 'bad']
const PARENT: Partial<Record<NodeId, NodeId>> = { card: 'html', item: 'card', bad: 'card' }

const STAGES: { id: Stage; label: string; y: number }[] = [
  { id: 'decl', label: 'declared', y: 0.2 },
  { id: 'sub', label: 'var() replaced', y: 2.6 },
  { id: 'comp', label: 'computed', y: 5.0 },
]
const PX = 6.0
const PW = 4.6

export function Scene({ step }: { step: Step }) {
  const { gaps, focus, from, pipe } = step
  const stageTone = (id: Stage): ShadeName => {
    if (!pipe || id !== pipe.stage) return 'neutral'
    if (id === 'comp') return 'micro'
    if (id === 'decl' && pipe.loser) return 'micro'
    return 'stack'
  }
  const value = (id: Stage) => (pipe ? (id === 'decl' ? pipe.decl : id === 'sub' ? pipe.sub : pipe.comp) : undefined)
  const sub = STAGES[1]

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Computed --gap: ${ORDER.map((id) => `${id} ${gaps[id]}`).join(', ')}.${
        pipe ? ` ${focus ?? ''}: ${[pipe.decl, pipe.sub, pipe.comp].filter(Boolean).join(' → ')}.` : ''
      }${pipe?.invalid ? ' Invalid at computed-value time.' : ''}`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={0.2} y={0.2} w={5.2} d={5.7} tone="neutral" label="DOM tree" />
      {STAGES.map((s) => (
        <IsoPad key={s.id} x={5.8} y={s.y} w={5} d={1.5} tone="macro" label={s.label} active={pipe?.stage === s.id} />
      ))}

      {ORDER.map((id) => {
        const p = PARENT[id]
        if (!p) return null
        const a = NODE[p]
        const b = NODE[id]
        const elbow = { x: a.x + 0.25, y: b.y + D / 2 }
        return (
          <g key={`link-${id}`}>
            <IsoLink from={{ x: a.x + 0.25, y: a.y + D }} to={elbow} color={shades.neutral.edge} />
            <IsoLink from={elbow} to={{ x: b.x, y: b.y + D / 2 }} color={shades.neutral.edge} />
          </g>
        )
      })}

      {ORDER.map((id) => (
        <IsoBlock
          key={`tree-${id}`}
          at={{ x: NODE[id].x, y: NODE[id].y, z: 0 }}
          w={W}
          d={D}
          h={0.2}
          tone={id === focus ? 'stack' : 'neutral'}
          label={`${id.padEnd(5)}--gap: ${gaps[id]}`}
          labelOn="top"
          active={id === focus}
        />
      ))}

      <AnimatePresence>
        {focus && from && (
          <IsoArrow
            key={`inherit-${from}-${focus}`}
            from={{ x: NODE[from].x + W + 0.3, y: NODE[from].y + 0.5, z: 0.1 }}
            to={{ x: NODE[focus].x + W + 0.3, y: NODE[focus].y + 0.5, z: 0.1 }}
            color={shades.micro.left}
            arc={1}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {pipe?.loser && (
          <IsoBlock
            key={`decl-loser-${pipe.key}`}
            at={{ x: PX, y: 0.3, z: 0 }}
            w={PW}
            d={0.6}
            h={0.2}
            tone="webapi"
            label={pipe.loser}
            labelOn="top"
            exitTo={{ x: 0, y: 0, z: 1 }}
          />
        )}
        {pipe &&
          STAGES.map((s) => {
            const v = value(s.id)
            if (!v) return null
            const pair = s.id === 'decl' && pipe.loser
            return (
              <IsoBlock
                key={`${s.id}-${pipe.key}`}
                at={{ x: PX, y: pair ? 0.95 : s.y + 0.2, z: 0 }}
                w={PW}
                d={pair ? 0.65 : 1.1}
                h={0.3}
                tone={stageTone(s.id)}
                label={v}
                labelOn="top"
                enterFrom={{ x: -3, y: 0, z: 1 }}
                exitTo={{ x: 2, y: 0, z: 1 }}
              />
            )
          })}
      </AnimatePresence>

      <AnimatePresence>
        {pipe?.invalid && (
          <motion.g key="invalid" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <IsoRing cx={PX + PW - 0.6} cy={sub.y + 0.75} r={0.45} spinning tone="alert" />
          </motion.g>
        )}
      </AnimatePresence>
    </svg>
  )
}
