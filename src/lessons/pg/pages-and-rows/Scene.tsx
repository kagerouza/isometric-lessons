import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, viewBoxFor, type ShadeName } from '../../../iso'
import type { Step, Tuple } from './steps'

/*
 * Floor plan (world units), 12 × 5. The heap is a row of page pads along +x; each page holds up to 8 line-pointer
 * slots as thin plates, slot 1 at the back, slot 8 at the front.
 *
 *   page p    x 0.3 + 3.8p .. + 3.4    y 0.3..4.9
 *   slot s    x + 0.2 .. + 3.2         y 0.5 + 0.52(s − 1), depth 0.46
 */
const COLS = 12
const ROWS = 5
const PX = (p: number) => 0.3 + p * 3.8
const SY = (s: number) => 0.5 + (s - 1) * 0.52

const TONE: Record<Tuple['state'], ShadeName> = { rest: 'macro', focus: 'stack', new: 'micro', dead: 'neutral' }

export function Scene({ step }: { step: Step }) {
  const { pages, tuples } = step
  const sorted = [...tuples].sort((a, b) => a.page - b.page || a.slot - b.slot)

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 1.2)}
      className="h-auto w-full"
      role="img"
      aria-label={`${pages} page${pages === 1 ? '' : 's'}. ${
        tuples.length
          ? tuples.map((t) => `(${t.page},${t.slot}) id ${t.id}${t.state === 'dead' ? ' dead' : ''}`).join(', ')
          : 'No rows yet.'
      }`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      {[0, 1, 2].map((p) => (
        <IsoPad
          key={p}
          x={PX(p)}
          y={0.3}
          w={3.4}
          d={4.6}
          tone="macro"
          label={p < pages ? `page ${p} · 8 kB` : undefined}
          active={p < pages}
        />
      ))}
      <AnimatePresence>
        {sorted.map((t) => (
          <IsoBlock
            key={t.key}
            at={{ x: PX(t.page) + 0.2, y: SY(t.slot), z: 0 }}
            w={3}
            d={0.46}
            h={0.15}
            tone={TONE[t.state]}
            label={`(${t.page},${t.slot}) · id ${t.id}`}
            labelOn="top"
            active={t.state === 'focus' || t.state === 'new'}
            enterFrom={{ x: 0, y: 0, z: 1.2 }}
            exitTo={{ x: 0, y: 0, z: 1.2 }}
          />
        ))}
      </AnimatePresence>
    </svg>
  )
}
