import { AnimatePresence, motion } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, IsoRing, viewBoxFor, type ShadeName } from '../../../iso'
import type { Col, Item, Step } from './steps'

/*
 * Floor plan (world units), 13 × 10. One column per way the sample loses (or keeps) an error. Columns step
 * (+3.2, −1.2), so they sit almost level on screen and their x ranges never overlap. In each column what was thrown
 * stacks up on the back pad (an error on top of its cause), and what reached the handler lies flat on the front pad,
 * so towers never hide a label.
 *
 *   column c        bx = 0.3 + 3.2c, by = 0.3 + 1.2(3 − c), width 3.0
 *     thrown        y by .. by + 2.2          blocks stacked upward, bottom first
 *     caught        y by + 3.7 .. by + 5.7    thin plates, front to back
 *
 * An item keeps its id when it moves from thrown to caught, so it flies forward.
 */
const COLS = 13
const ROWS = 10
const ORDER: Col[] = ['string', 'rethrow', 'cause', 'promise']
const NAMES: Record<Col, string> = { string: 'string', rethrow: 'rethrow', cause: 'with cause', promise: 'promise' }
const BX = (c: Col) => 0.3 + ORDER.indexOf(c) * 3.2
const BY = (c: Col) => 0.3 + (3 - ORDER.indexOf(c)) * 1.2
const LIFT = 0.56

const TONE: Record<Item['state'], ShadeName> = {
  focus: 'stack',
  held: 'macro',
  kept: 'micro',
  lost: 'webapi',
  gone: 'neutral',
}

export function Scene({ step }: { step: Step }) {
  const { thrown, caught, col, rings = [] } = step

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.4)}
      className="h-auto w-full"
      role="img"
      aria-label={ORDER.map(
        (c) =>
          `${NAMES[c]}: thrown ${thrown[c].map((it) => it.label).join(', ') || 'nothing'}; caught ${
            caught[c].map((it) => it.label).join(', ') || 'nothing'
          }`,
      ).join('. ')}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      {ORDER.map((c) => (
        <g key={`pads-${c}`}>
          <IsoPad x={BX(c)} y={BY(c)} w={3.0} d={2.2} tone="macro" label={NAMES[c]} active={c === col} />
          <IsoPad x={BX(c)} y={BY(c) + 3.7} w={3.0} d={2.0} tone="neutral" label="caught" active={caught[c].length > 0} />
        </g>
      ))}

      {rings.map((c) => (
        <IsoRing key={`ring-${c}`} cx={BX(c) + 1.5} cy={BY(c) + 4.7} r={1.25} spinning={false} tone="alert" />
      ))}

      {ORDER.map((c) => (
        <g key={`col-${c}`}>
          <AnimatePresence>
            {thrown[c].map((it, k) => (
              <motion.g key={`${c}-${it.id}`} animate={{ opacity: it.state === 'gone' ? 0.35 : 1 }}>
                <IsoBlock
                  at={{ x: BX(c) + 0.1, y: BY(c) + 0.4, z: k * LIFT }}
                  w={2.8}
                  d={1.4}
                  h={0.5}
                  tone={TONE[it.state]}
                  label={it.label}
                  active={it.state === 'focus'}
                  enterFrom={{ x: 0, y: 0, z: 1.2 }}
                  exitTo={{ x: 0, y: 3, z: 0 }}
                />
              </motion.g>
            ))}
            {caught[c].map((it, k) => (
              <motion.g key={`${c}-${it.id}`} animate={{ opacity: it.state === 'gone' ? 0.4 : 1 }}>
                <IsoBlock
                  at={{ x: BX(c) + 0.1, y: BY(c) + 3.85 + k * 0.85, z: 0 }}
                  w={2.8}
                  d={0.7}
                  h={0.3}
                  tone={TONE[it.state]}
                  label={it.label}
                  labelOn="top"
                  active={it.state === 'focus'}
                  enterFrom={{ x: 0, y: -3, z: 1 }}
                  exitTo={{ x: 0, y: -3, z: 1 }}
                />
              </motion.g>
            ))}
          </AnimatePresence>
        </g>
      ))}
    </svg>
  )
}
