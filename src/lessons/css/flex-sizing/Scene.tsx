import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, viewBoxFor } from '../../../iso'
import type { Item, Step } from './steps'

/*
 * Floor plan (world units), 11 × 11. The main axis runs along x at one unit per 60 px: x = 0.4 + px / 60, so the
 * 600 px container reaches x 10.4 and the 300 px one x 5.4.
 *
 *   flex-basis    pad y 0.4..2.2, items y 0.6..2.0   each item at its basis, end to end; free space in green after
 *                                                    them; the pad is the container, so overflow pokes past it
 *   final width   pad y 3.4..5.2, items y 3.6..5.0   each item's used width; the 180 px chip is a dark unlabelled strip along a's front edge (a label there would sit on a's)
 *   arithmetic    plates y 6.6..8.0 (one per item, x 0.4 / 3.8 / 7.2), summary y 8.6..9.8
 *
 * Pad labels sit just in front of each pad (y 2.75 and 5.75), in the gaps between rows. Nothing rises above 0.5.
 */
const COLS = 11
const ROWS = 11
const X = (px: number) => 0.4 + px / 60
const ITEM_H = 0.14

function lay(items: Item[]) {
  let at = 0
  return items.map((i) => {
    const x = at
    at += i.w
    return { ...i, x }
  })
}

export function Scene({ step }: { step: Step }) {
  const { width, basis, free, final, chip, math, sum } = step
  const basisAt = lay(basis)
  const finalAt = final ? lay(final) : []
  const basisEnd = basis.reduce((s, i) => s + i.w, 0)
  const padW = X(width) - X(0) + 0.2

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Container ${width} px. Bases ${basis.map((i) => i.w).join(', ')}.${
        final ? ` Final widths ${final.map((i) => i.w).join(', ')}.` : ''
      }`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={0.3} y={0.4} w={padW} d={1.8} tone="macro" label={`flex-basis · ${width} px`} />
      <IsoPad x={0.3} y={3.4} w={padW} d={1.8} tone="macro" label="final width" active={!!final} />

      <AnimatePresence>
        {basisAt.map((i) => (
          <IsoBlock
            key={`basis-${i.id}`}
            at={{ x: X(i.x), y: 0.6, z: 0 }}
            w={i.w / 60}
            d={1.4}
            h={ITEM_H}
            tone={i.tone}
            label={i.label}
            labelOn="top"
            active={i.tone === 'stack'}
          />
        ))}
        {free && (
          <IsoBlock
            key="basis-free"
            at={{ x: X(basisEnd), y: 0.6, z: 0 }}
            w={free / 60}
            d={1.4}
            h={0.05}
            tone="micro"
            label={`free +${free}`}
            labelOn="top"
            enterFrom={{ x: 0, y: 0, z: 0.6 }}
            exitTo={{ x: 0, y: 0, z: 0.6 }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {finalAt.map((i) => (
          <IsoBlock
            key={`final-${i.id}`}
            at={{ x: X(i.x), y: 3.6, z: 0 }}
            w={i.w / 60}
            d={1.4}
            h={ITEM_H}
            tone={i.tone}
            label={i.label}
            labelOn="top"
            active={i.tone === 'stack'}
            enterFrom={{ x: 0, y: -3, z: 0 }}
            exitTo={{ x: 0, y: 0, z: 1 }}
          />
        ))}
        {chip && final && (
          <IsoBlock
            key="final-chip"
            at={{ x: X(0), y: 4.6, z: ITEM_H }}
            w={180 / 60}
            d={0.4}
            h={0.06}
            tone="neutral"
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {math.map((r, n) => (
          <IsoBlock
            key={`math-${r.id}`}
            at={{ x: 0.4 + n * 3.4, y: 6.6, z: 0 }}
            w={3.2}
            d={1.4}
            h={0.2}
            tone={r.tone}
            label={r.label}
            labelOn="top"
            enterFrom={{ x: 0, y: 0, z: 1 }}
            exitTo={{ x: 0, y: 0, z: 1 }}
          />
        ))}
        {sum && (
          <IsoBlock
            key="math-sum"
            at={{ x: 0.4, y: 8.6, z: 0 }}
            w={10}
            d={1.2}
            h={0.2}
            tone={sum.tone}
            label={sum.label}
            labelOn="top"
            enterFrom={{ x: 0, y: 0, z: 1 }}
            exitTo={{ x: 0, y: 0, z: 1 }}
          />
        )}
      </AnimatePresence>
    </svg>
  )
}
