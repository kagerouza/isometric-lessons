import { motion, useReducedMotion } from 'motion/react'
import { IsoGrid, pts, shades, type ShadeName } from '../iso'
import { VIEW, type SceneSpec } from './sceneSpec'

/** A lesson card's picture: a small isometric scene drawn for that lesson. The blocks bob in turn on hover. */
export function LessonScene({ scene, tone, playing }: { scene: SceneSpec; tone: ShadeName; playing: boolean }) {
  const reduce = useReducedMotion()
  const animate = playing && !reduce
  return (
    <svg viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}`} className="h-full w-full" aria-hidden="true">
      <IsoGrid cols={4} rows={4} />
      {scene.map(([x, y, z, w, d, h, t, ghost], i) => {
        const s = shades[t ?? tone]
        const top = [
          { x, y, z: z + h },
          { x: x + w, y, z: z + h },
          { x: x + w, y: y + d, z: z + h },
          { x, y: y + d, z: z + h },
        ]
        const front = [
          { x, y: y + d, z: z + h },
          { x: x + w, y: y + d, z: z + h },
          { x: x + w, y: y + d, z },
          { x, y: y + d, z },
        ]
        const side = [
          { x: x + w, y, z: z + h },
          { x: x + w, y: y + d, z: z + h },
          { x: x + w, y: y + d, z },
          { x: x + w, y, z },
        ]
        const g = ghost ? { opacity: 0.35, strokeDasharray: '4 3', stroke: s.edge, strokeWidth: 1 } : {}
        return (
          <motion.g
            key={i}
            {...g}
            animate={animate ? { y: [0, -8, 0] } : { y: 0 }}
            transition={
              animate ? { duration: 2.6, repeat: Infinity, delay: i * 0.15, ease: 'easeInOut' } : { duration: 0.3 }
            }
          >
            <polygon points={pts(side)} fill={s.right} />
            <polygon points={pts(front)} fill={s.left} />
            <polygon points={pts(top)} fill={s.top} />
          </motion.g>
        )
      })}
    </svg>
  )
}
