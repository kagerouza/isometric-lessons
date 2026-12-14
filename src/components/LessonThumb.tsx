import { motion, useReducedMotion } from 'motion/react'
import { IsoGrid, pts, shades, viewBoxFor, type ShadeName } from '../iso'

/** A tiny looping iso scene for lesson cards: three blocks that stack and settle. */
export function LessonThumb({ tone, playing }: { tone: ShadeName; playing: boolean }) {
  const reduce = useReducedMotion()
  const s = shades[tone]
  const animate = playing && !reduce
  return (
    <svg viewBox={viewBoxFor(4, 4, 3, 8)} className="h-full w-full" aria-hidden="true">
      <IsoGrid cols={4} rows={4} />
      {[0, 1, 2].map((i) => (
        <motion.g
          key={i}
          animate={animate ? { y: [0, -10, 0] } : { y: 0 }}
          transition={
            animate ? { duration: 2.8, repeat: Infinity, delay: i * 0.18, ease: 'easeInOut' } : { duration: 0.3 }
          }
        >
          <polygon points={pts(face('side', i))} fill={s.right} />
          <polygon points={pts(face('front', i))} fill={s.left} />
          <polygon points={pts(face('top', i))} fill={s.top} />
        </motion.g>
      ))}
    </svg>
  )
}

function face(kind: 'top' | 'front' | 'side', i: number) {
  const x = 1,
    y = 1,
    w = 2,
    d = 2,
    h = 0.6
  const z = i * 0.75
  if (kind === 'top')
    return [
      { x, y, z: z + h },
      { x: x + w, y, z: z + h },
      { x: x + w, y: y + d, z: z + h },
      { x, y: y + d, z: z + h },
    ]
  if (kind === 'front')
    return [
      { x, y: y + d, z: z + h },
      { x: x + w, y: y + d, z: z + h },
      { x: x + w, y: y + d, z },
      { x, y: y + d, z },
    ]
  return [
    { x: x + w, y, z: z + h },
    { x: x + w, y: y + d, z: z + h },
    { x: x + w, y: y + d, z },
    { x: x + w, y, z },
  ]
}
