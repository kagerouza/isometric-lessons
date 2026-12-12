import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoLink, IsoPad, shades, viewBoxFor, type ShadeName } from '../../../iso'
import type { Step } from './steps'

/*
 * Floor plan (world units), 13 × 7. The same heap twice: as a tree on the left, as its array on the right.
 *
 * Tree (React course layout): index i at screen offset u and level v sits at x = (v + u) / 2 + 1.0,
 * y = (v − u) / 2 + 0.7, so siblings share a screen height and deeper levels sit lower.
 *   index 0 (0, 0) · 1 (−2.6, 2.6) · 2 (2.6, 2.6) · 3 (−3.9, 5.2) · 4 (−1.3, 5.2)   x 0.4..4.3, y 0.2..5.8
 * Array: one slot pad per index along +x, index printed on the floor in front.
 *   slots          x 5.6 + 1.5i (w 1.3), y 0.4..1.8
 *   popped         x 5.6..10.0, y 3.0..4.4   values pop() returned, in order
 *   swaps          x 5.6..10.6, y 5.6..6.4
 * Each value keeps the ids tree-<v> and arr-<v>, so a swap slides both blocks and a pop flies the array block
 * to the popped pad.
 */
const COLS = 13
const ROWS = 7
const NODE = { w: 1.2, d: 1.0, h: 0.6 }
const LEVEL = 2.6

const SPOT = [
  { u: 0, level: 0 },
  { u: -2.6, level: 1 },
  { u: 2.6, level: 1 },
  { u: -3.9, level: 2 },
  { u: -1.3, level: 2 },
]
const tree = (i: number) => {
  const { u, level } = SPOT[i]
  const v = level * LEVEL
  return { x: (v + u) / 2 + 1.0, y: (v - u) / 2 + 0.7 }
}
const SLOT_X = (i: number) => 5.6 + 1.5 * i
const SLOT_Y = 0.4

export function Scene({ step }: { step: Step }) {
  const { heap, focus, against, swapped, popped, swaps } = step

  const tone = (v: number): ShadeName => {
    if (v === focus) return 'stack'
    if (swapped?.includes(v)) return 'webapi'
    return 'macro'
  }
  const lit = (v: number) => v === focus || v === against

  // Tree blocks back to front.
  const treeOrder = heap
    .map((v, i) => ({ v, i, c: tree(i) }))
    .sort((a, b) => a.c.x + a.c.y - (b.c.x + b.c.y))

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Min-heap array: ${heap.join(', ')}. Popped: ${popped.join(', ') || 'none'}. Swaps: ${swaps}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />

      {Array.from({ length: 5 }, (_, i) => (
        <IsoPad key={`slot-${i}`} x={SLOT_X(i)} y={SLOT_Y} w={1.3} d={1.4} tone={i < heap.length ? 'macro' : 'neutral'} label={String(i)} />
      ))}
      <IsoPad x={5.6} y={3.0} w={4.4} d={1.4} tone="neutral" label="popped" active={popped.length > 0} />

      <AnimatePresence>
        {heap.map((v, i) => {
          if (i === 0) return null
          const p = (i - 1) >> 1
          const pv = heap[p]
          const hot = (v === focus && (pv === against || swapped?.includes(pv))) || (pv === focus && (v === against || swapped?.includes(v)))
          return (
            <IsoLink
              key={`edge-${i}`}
              from={{ ...tree(p), z: 0 }}
              to={{ ...tree(i), z: 0 }}
              color={hot ? shades.stack.top : shades.neutral.edge}
              active={hot}
            />
          )
        })}
      </AnimatePresence>

      <AnimatePresence>
        {treeOrder.map(({ v, i, c }) => (
          <IsoBlock
            key={`tree-${v}`}
            at={{ x: c.x - NODE.w / 2, y: c.y - NODE.d / 2, z: 0 }}
            w={NODE.w}
            d={NODE.d}
            h={NODE.h}
            tone={tone(v)}
            label={String(v)}
            active={lit(v)}
            exitTo={i === 0 ? { x: 4, y: 0, z: 1 } : undefined}
          />
        ))}
      </AnimatePresence>

      <AnimatePresence>
        {heap.map((v, i) => (
          <IsoBlock
            key={`arr-${v}`}
            at={{ x: SLOT_X(i) + 0.15, y: SLOT_Y + 0.25, z: 0 }}
            w={1.0}
            d={0.9}
            h={0.6}
            tone={tone(v)}
            label={String(v)}
            active={lit(v)}
          />
        ))}
        {popped.map((v, j) => (
          <IsoBlock
            key={`arr-${v}`}
            at={{ x: 5.8 + j * 1.3, y: 3.25, z: 0 }}
            w={1.0}
            d={0.9}
            h={0.6}
            tone="micro"
            label={String(v)}
          />
        ))}
      </AnimatePresence>

      <IsoBlock key="swaps" at={{ x: 5.6, y: 5.6, z: 0 }} w={5} d={0.8} h={0.35} tone="neutral" label={`swaps: ${swaps}`} />
    </svg>
  )
}
