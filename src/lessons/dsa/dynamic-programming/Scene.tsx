import { AnimatePresence, motion } from 'motion/react'
import { IsoArrow, IsoBlock, IsoGrid, IsoPad, shades, viewBoxFor, type ShadeName } from '../../../iso'
import { BEST, PICK, type Step } from './steps'

/*
 * Floor plan (world units), 11 × 8.
 *
 *   coins          x 0.3..4.6,  y 0.3..1.7   the three coins; the ones the current cell tries light up
 *   table          x 0.3 + a × 1.45 (w 1.25), y 2.9..4.3   one pad per amount 0..6, its answer as a block
 *   checks         x 0.3..4.3,  y 5.6..6.5
 *   greedy         x 4.8..10.3, y 5.6..6.5   greedy's answer, with the table's answer right in front of it
 *   result         x 4.8..10.3, y 6.8..7.7   (the front rows sit clear of the index labels printed under the table)
 *
 * The back row right of the coins stays clear: the look-back arrows arc through it.
 * A cell's block is taller the more coins its answer needs (0.35 + best × 0.3), so the table reads as a bar
 * chart. Looks back are arrows from the earlier cell's top to the current cell's top: the label is on the
 * front face, so the arrows never cover it.
 */
const COLS = 11
const ROWS = 8
const COINS = [1, 3, 4]
const CELL_X = (a: number) => 0.3 + a * 1.45
const CELL_Y = 2.9
const BLOCK = { w: 1.05, d: 0.9 }
const height = (a: number) => 0.35 + BEST[a] * 0.3
const top = (a: number) => ({ x: CELL_X(a) + 0.1 + BLOCK.w / 2, y: CELL_Y + 0.25 + BLOCK.d / 2, z: height(a) })

export function Scene({ step }: { step: Step }) {
  const { filled, current, reads = [], greedy, walk, checks, result } = step
  const winCoin = reads.find((r) => r.win)?.coin
  const readCoins = reads.map((r) => r.coin)
  const walkCoins = walk ? walk.slice(0, -1).map((a) => PICK[a]) : []

  const coinTone = (c: number): ShadeName => {
    if (walkCoins.includes(c)) return 'micro'
    if (c === winCoin) return 'stack'
    if (readCoins.includes(c)) return 'macro'
    return current !== undefined && current > 0 ? 'neutral' : 'macro'
  }
  const cellTone = (a: number): ShadeName => {
    if (walk?.includes(a)) return 'micro'
    if (a === current) return 'stack'
    return 'macro'
  }

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 3)}
      className="h-auto w-full"
      role="img"
      aria-label={`Table: ${filled < 0 ? 'empty' : BEST.slice(0, filled + 1).join(' ')}.${
        current !== undefined ? ` Computing best[${current}].` : ''
      } ${checks} checks.${result ? ` ${result}.` : ''}`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={0.3} y={0.3} w={4.3} d={1.4} tone="neutral" label="coins" active={reads.length > 0} />

      {COINS.map((c, j) => (
        <IsoBlock
          key={`coin-${c}`}
          at={{ x: 0.5 + j * 1.4, y: 0.55, z: 0 }}
          w={1.1}
          d={0.9}
          h={0.4}
          tone={coinTone(c)}
          label={`c ${c}`}
          active={c === winCoin}
        />
      ))}

      <AnimatePresence>
        {greedy && (
          <IsoBlock key="greedy" at={{ x: 4.8, y: 5.6, z: 0 }} w={5.5} d={0.9} h={0.35} tone="webapi" label="greedy: 4 + 1 + 1" />
        )}
      </AnimatePresence>

      {BEST.map((_, a) => (
        <IsoPad key={`pad-${a}`} x={CELL_X(a)} y={CELL_Y} w={1.25} d={1.4} tone="macro" label={String(a)} active={a === current} />
      ))}

      <AnimatePresence>
        {BEST.slice(0, filled + 1).map((b, a) => (
          <IsoBlock
            key={`cell-${a}`}
            at={{ x: CELL_X(a) + 0.1, y: CELL_Y + 0.25, z: 0 }}
            w={BLOCK.w}
            d={BLOCK.d}
            h={height(a)}
            tone={cellTone(a)}
            label={String(b)}
            active={a === current}
          />
        ))}
      </AnimatePresence>

      <IsoBlock key="checks" at={{ x: 0.3, y: 5.6, z: 0 }} w={4} d={0.9} h={0.35} tone="neutral" label={`checks: ${checks}`} />
      <AnimatePresence>
        {result && <IsoBlock key="result" at={{ x: 4.8, y: 6.8, z: 0 }} w={5.5} d={0.9} h={0.35} tone="micro" label={result} />}
      </AnimatePresence>

      <AnimatePresence>
        {current !== undefined &&
          reads.map((r) => (
            <IsoArrow
              key={`read-${current}-${r.from}`}
              from={{ ...top(r.from), z: top(r.from).z + 0.1 }}
              to={{ ...top(current), z: top(current).z + 0.1 }}
              color={r.win ? shades.stack.left : shades.neutral.ink}
              arc={0.9 + (current - r.from) * 0.35}
            />
          ))}
        {walk &&
          walk.slice(0, -1).map((a, i) => (
            <motion.g key={`walk-${a}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <IsoArrow
                from={{ ...top(a), z: top(a).z + 0.1 }}
                to={{ ...top(walk[i + 1]), z: top(walk[i + 1]).z + 0.1 }}
                color={shades.micro.left}
                arc={1.6}
              />
            </motion.g>
          ))}
      </AnimatePresence>
    </svg>
  )
}
