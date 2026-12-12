import { AnimatePresence } from 'motion/react'
import { IsoArrow, IsoBlock, IsoGrid, IsoPad, shades, viewBoxFor, type ShadeName } from '../../../iso'
import type { Step } from './steps'

/*
 * Floor plan (world units), 12 × 7.
 *
 *   waiting        x 0.3..5.6,  y 0.3..1.9   the key being hashed, or the old entries during a resize
 *   hash           x 6.0..11.7, y 0.3..1.9   a plate showing hash(key) or hash % buckets.length
 *   buckets        x 0.3 + i × 1.45 (w 1.25), y 2.7..4.1   one pad per bucket, entries stacked upward
 *   load           x 0.3..6.3,  y 5.2..6.2   entries / buckets
 *
 * get()'s comparison is an arrow pointing at the entry's right face, so it stays visible when another entry is
 * stacked on top and never covers the key printed on the front face.
 *
 * Bucket indexes keep their place when the array doubles, so pads 4..7 appear to the right on resize.
 * Entries keep the id `entry-<key>` everywhere, so a key flies from the back row into its bucket.
 */
const COLS = 12
const ROWS = 7
const PAD_X = (i: number) => 0.3 + i * 1.45
const BUCKET_Y = 2.7
const ENTRY = { w: 1.05, d: 0.9, h: 0.7 }
const LIFT = 0.75

interface Placed {
  key: string
  x: number
  y: number
  z: number
  where: 'waiting' | number
}

export function Scene({ step }: { step: Step }) {
  const { n, buckets, waiting, calc, target, focus, probe, hit, collision, resizing, load } = step

  const placed: Placed[] = [
    ...waiting.map((key, j) => ({ key, x: 0.55 + j * 1.25, y: 0.65, z: 0, where: 'waiting' as const })),
    ...buckets.flatMap((keys, i) =>
      keys.map((key, j) => ({ key, x: PAD_X(i) + 0.1, y: BUCKET_Y + 0.25, z: j * LIFT, where: i })),
    ),
  ].sort((a, b) => a.x + a.y - (b.x + b.y) || a.z - b.z)

  const tone = (p: Placed): ShadeName => {
    if (p.key === hit) return 'micro'
    if (p.key === probe) return 'neutral'
    if (p.key === focus) return 'stack'
    if (p.where === 'waiting' && resizing) return 'webapi'
    if (p.where === collision) return 'webapi'
    return 'macro'
  }

  const over = load.includes('>')
  const pointed = hit ?? probe
  const pointedAt = placed.find((p) => p.key === pointed)
  const stackTop = target === undefined ? 0 : buckets[target].length * LIFT

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 3)}
      className="h-auto w-full"
      role="img"
      aria-label={`${n} buckets: ${buckets
        .map((b, i) => `${i}: ${b.length ? b.join(', ') : 'empty'}`)
        .join('; ')}. ${load}.${hit ? ` Found ${hit}.` : ''}`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={0.3} y={0.3} w={5.3} d={1.6} tone={resizing ? 'webapi' : 'neutral'} label={resizing ? 'old entries' : 'key'} active={waiting.length > 0} />
      <IsoPad x={6} y={0.3} w={5.7} d={1.6} tone="neutral" label="hash" active={!!calc} />

      {Array.from({ length: n }, (_, i) => (
        <IsoPad
          key={`pad-${i}`}
          x={PAD_X(i)}
          y={BUCKET_Y}
          w={1.25}
          d={1.4}
          tone={i === collision ? 'webapi' : 'macro'}
          label={String(i)}
          active={i === target}
        />
      ))}

      <AnimatePresence>
        {calc && (
          <IsoBlock key="calc" at={{ x: 6.2, y: 0.65, z: 0 }} w={5.3} d={0.9} h={0.5} tone="stack" label={calc} />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {placed.map((p) => (
          <IsoBlock
            key={`entry-${p.key}`}
            at={{ x: p.x, y: p.y, z: p.z }}
            w={ENTRY.w}
            d={ENTRY.d}
            h={ENTRY.h}
            tone={tone(p)}
            label={p.key}
            active={p.key === focus || p.key === probe || p.key === hit}
          />
        ))}
      </AnimatePresence>

      <IsoBlock key="load" at={{ x: 0.3, y: 5.2, z: 0 }} w={6} d={1} h={0.35} tone={over ? 'webapi' : 'neutral'} label={load} />

      <AnimatePresence>
        {calc && target !== undefined && !pointed && (
          <IsoArrow
            key={`route-${calc}`}
            from={{ x: 8.8, y: 1.1, z: 0.5 }}
            to={{ x: PAD_X(target) + 0.6, y: BUCKET_Y + 0.7, z: stackTop + 0.2 }}
            color={shades.stack.left}
            arc={2.2}
          />
        )}
        {pointedAt && (
          <IsoArrow
            key={`probe-${pointed}`}
            from={{ x: pointedAt.x + ENTRY.w + 1.5, y: pointedAt.y + ENTRY.d / 2, z: pointedAt.z + ENTRY.h / 2 }}
            to={{ x: pointedAt.x + ENTRY.w + 0.05, y: pointedAt.y + ENTRY.d / 2, z: pointedAt.z + ENTRY.h / 2 }}
            color={shades.neutral.ink}
            arc={0.4}
          />
        )}
      </AnimatePresence>
    </svg>
  )
}
