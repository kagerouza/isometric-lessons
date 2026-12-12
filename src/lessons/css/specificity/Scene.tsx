import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, viewBoxFor, type ShadeName } from '../../../iso'
import type { Col, Step } from './steps'

/*
 * Floor plan (world units), 13 × 5. One pad per rule, side by side along x, in source order.
 *
 *   rule g pad        x 0.2 + 4.2 g .. +3.9,   y 0.2..4.8
 *     score columns   y 0.5..1.4   a / b / c at x +0.25, +1.5, +2.75 (0.9 × 0.9): one cube per point
 *     column plates   y 1.6..2.2   "a 1", "b 2", "c 2" under each column
 *     selector plate  y 2.5..3.3   the selector, w 3.6 (about 16 characters)
 *     value plate     y 3.6..4.4   the declared colour
 *
 * The cubes are the only things that rise, and they sit on the back row of each pad, so they never hide a
 * label. Neighbouring pads are 0.3 apart along x, which keeps a tall column clear of the pad to its left.
 */
const COLS = 13
const ROWS = 5

const COL_IDS: Col[] = ['a', 'b', 'c']
const CUBE_H = 0.42
const padX = (g: number) => 0.2 + g * 4.2

export function Scene({ step }: { step: Step }) {
  const { rules, focus, decide, winner } = step
  const imp = decide === 'imp'

  const selTone = (g: number): ShadeName => (g === winner ? 'micro' : g === focus ? 'stack' : 'neutral')
  const valTone = (g: number): ShadeName =>
    g === winner ? 'micro' : winner !== undefined ? 'webapi' : rules[g].important ? 'stack' : 'neutral'
  const cubeTone = (c: Col): ShadeName => (imp ? 'neutral' : c === decide ? 'stack' : 'macro')

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 1.3)}
      className="h-auto w-full"
      role="img"
      aria-label={`Specificity scores: ${rules
        .map((r) => `${r.sel} (${r.score.join(', ')})${r.important ? ' important' : ''}`)
        .join(', ')}.${winner !== undefined ? ` ${rules[winner].value} wins.` : ''}`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      {rules.map((_, g) => (
        <IsoPad
          key={`pad-${g}`}
          x={padX(g)}
          y={0.2}
          w={3.9}
          d={4.6}
          tone={g === winner ? 'micro' : 'neutral'}
          label={`rule ${g + 1}`}
          active={g === winner || g === focus}
        />
      ))}

      {rules.map((r, g) => {
        const x0 = padX(g)
        return (
          <g key={`rule-${g}`}>
            <AnimatePresence>
              {COL_IDS.flatMap((c, ci) =>
                Array.from({ length: r.score[ci] }, (_, k) => (
                  <IsoBlock
                    key={`cube-${g}-${c}-${k}`}
                    at={{ x: x0 + 0.25 + ci * 1.25, y: 0.5, z: k * CUBE_H }}
                    w={0.9}
                    d={0.9}
                    h={CUBE_H - 0.04}
                    tone={cubeTone(c)}
                    enterFrom={{ x: 0, y: 0, z: 1.2 }}
                    exitTo={{ x: 0, y: 0, z: 1.2 }}
                  />
                )),
              )}
            </AnimatePresence>
            {COL_IDS.map((c, ci) => (
              <IsoBlock
                key={`col-${g}-${c}`}
                at={{ x: x0 + 0.25 + ci * 1.25, y: 1.6, z: 0 }}
                w={0.9}
                d={0.6}
                h={0.14}
                tone={!imp && c === decide ? 'stack' : 'neutral'}
                label={`${c} ${r.score[ci]}`}
                labelOn="top"
              />
            ))}
            <IsoBlock
              key={`sel-${g}`}
              at={{ x: x0 + 0.15, y: 2.5, z: 0 }}
              w={3.6}
              d={0.8}
              h={0.2}
              tone={selTone(g)}
              label={r.sel}
              labelOn="top"
              active={g === focus}
            />
            <IsoBlock
              key={`val-${g}`}
              at={{ x: x0 + 0.15, y: 3.6, z: 0 }}
              w={3.6}
              d={0.8}
              h={0.2}
              tone={valTone(g)}
              label={r.value}
              labelOn="top"
              active={g === winner}
            />
          </g>
        )
      })}
    </svg>
  )
}
