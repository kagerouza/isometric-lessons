import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, viewBoxFor, type ShadeName } from '../../../iso'
import type { Cand, DeclId, FilterId, Step } from './steps'

/*
 * Floor plan (world units), 13 × 7. Three columns, read left to right.
 *
 *   in the running   x 0.2..4.8,   y 0.2..6.6   one row per declaration, source order back to front
 *   knocked out      x 5.0..9.6,   y 0.2..6.6   a knocked-out plate slides right along its own row
 *   filters          x 9.9..12.8,  y 0.2..6.6   the five questions, first at the back
 *
 *   declaration row i:  y 0.5 + i, d 0.8, plate w 4.2 (about 19 characters on its top face)
 *   filter row i:       y 0.5 + 1.2 i, d 1.0, plate w 2.6
 *
 * Nothing rises: every plate is flat on the floor, so no label is ever hidden.
 */
const COLS = 13
const ROWS = 7

const ORDER: DeclId[] = ['ua', 'base', 'hot', 'a', 'btn', 'cta']
const LABEL: Record<DeclId, string> = {
  ua: 'UA :any-link',
  base: 'base · #go orange',
  hot: '.hot red !important',
  a: 'a teal',
  btn: '.btn green',
  cta: '.cta blue',
}
const FILTERS: FilterId[] = ['origin', 'importance', 'layer', 'specificity', 'order']

const IN_X = 0.4
const OUT_X = 5.2

function tone(c: Cand): ShadeName {
  return c.state === 'win' ? 'micro' : c.state === 'out' ? 'webapi' : 'neutral'
}

export function Scene({ step }: { step: Step }) {
  const { cands, filter, asked } = step
  const winner = cands.find((c) => c.state === 'win')

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 1.2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Competing color declarations: ${cands
        .map((c) => `${LABEL[c.id]} (${c.state === 'in' ? 'in the running' : c.state === 'out' ? 'knocked out' : 'wins'})`)
        .join(', ')}.${filter ? ` Asking: ${filter}.` : ''}`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={0.2} y={0.2} w={4.6} d={6.4} tone="neutral" label="in the running" />
      <IsoPad x={5} y={0.2} w={4.6} d={6.4} tone="webapi" label="knocked out" />
      <IsoPad x={9.9} y={0.2} w={2.9} d={6.4} tone="macro" label="filters" active={!!filter} />

      <AnimatePresence>
        {cands.map((c) => {
          const row = ORDER.indexOf(c.id)
          return (
            <IsoBlock
              key={`decl-${c.id}`}
              at={{ x: c.state === 'out' ? OUT_X : IN_X, y: 0.5 + row, z: 0 }}
              w={4.2}
              d={0.8}
              h={0.22}
              tone={tone(c)}
              label={LABEL[c.id]}
              labelOn="top"
              active={!!c.fresh || c === winner}
              enterFrom={{ x: 0, y: 0, z: 1.5 }}
              exitTo={{ x: 0, y: 0, z: 1.5 }}
            />
          )
        })}
      </AnimatePresence>

      {FILTERS.map((f, i) => (
        <IsoBlock
          key={`filter-${f}`}
          at={{ x: 10.05, y: 0.5 + i * 1.2, z: 0 }}
          w={2.6}
          d={1.0}
          h={0.22}
          tone={f === filter ? 'stack' : asked.includes(f) ? 'macro' : 'neutral'}
          label={`${i + 1} ${f}`}
          labelOn="top"
          active={f === filter}
        />
      ))}
    </svg>
  )
}
