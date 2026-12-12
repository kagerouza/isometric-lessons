import { AnimatePresence, motion } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, viewBoxFor, type ShadeName } from '../../../iso'
import type { FlameBlock, Step } from './steps'

/*
 * Floor plan (world units), 12 × 6. The flame graph stands on the back pad, where it can rise without hiding
 * anything; the raw samples are a row of thin towers on the front strip. When the samples are merged they leave
 * the strip and the flame graph takes their place.
 *
 *   flame graph   x 0.3..11.7  y 0.3..3.3   blocks d 1.4 at y 1.2, h 0.75, level L at z 0.8L, 11 units = 100%
 *   samples       x 0.3..11.7  y 3.8..5.2   sample k at x 0.5 + 0.92k, w 0.7, one 0.28-tall frame per stack entry
 */
const COLS = 12
const ROWS = 6
const LEVEL_Z = 0.8

const TONE: Record<FlameBlock['state'], ShadeName> = {
  idle: 'macro',
  focus: 'stack',
  hot: 'webapi',
  dim: 'neutral',
}

export function Scene({ step }: { step: Step }) {
  const { samples, flame } = step
  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.0)}
      className="h-auto w-full"
      role="img"
      aria-label={
        flame.length
          ? `Flame graph: ${flame.map((b) => `${b.fn} ${Math.round((b.w / 11) * 100)}% wide`).join(', ')}`
          : `${samples.length} sample(s): ${samples.map((s) => s.stack.join(' > ')).join('; ') || 'none yet'}`
      }
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={0.3} y={0.3} w={11.4} d={3.0} tone="macro" label="flame graph · width = samples" active={flame.length > 0} />
      <IsoPad x={0.3} y={3.8} w={11.4} d={1.4} tone="neutral" label="samples, in time order" active={samples.length > 0} />

      <AnimatePresence>
        {flame.map((b) => (
          <motion.g key={`flame-${b.fn}`} animate={{ opacity: b.state === 'dim' ? 0.35 : 1 }}>
            <IsoBlock
              at={{ x: b.x, y: 1.2, z: b.level * LEVEL_Z }}
              w={b.w}
              d={1.4}
              h={0.75}
              tone={TONE[b.state]}
              label={b.fn}
              active={b.state === 'focus' || b.state === 'hot'}
              enterFrom={{ x: 0, y: 3, z: 0 }}
              exitTo={{ x: 0, y: 0, z: 1 }}
            />
          </motion.g>
        ))}
      </AnimatePresence>

      <AnimatePresence>
        {samples.map((s, k) =>
          s.stack.map((_, i) => (
            <IsoBlock
              key={`${s.id}-${i}`}
              at={{ x: 0.5 + 0.92 * k, y: 4.0, z: i * 0.3 }}
              w={0.7}
              d={1.0}
              h={0.28}
              tone={i === s.stack.length - 1 ? 'stack' : 'macro'}
              enterFrom={{ x: 0, y: 0, z: 1 }}
              exitTo={{ x: 0, y: -3, z: 0.6 }}
            />
          )),
        )}
      </AnimatePresence>
    </svg>
  )
}
