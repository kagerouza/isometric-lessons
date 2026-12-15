import { motion, useReducedMotionConfig } from 'motion/react'
import { FACE_TEXT_X, FLOOR_TEXT_X, pts, toIso, type Point3 } from './projection'
import { shades, type ShadeName } from './theme'

export interface IsoBlockProps {
  /** World position of the block's back-bottom corner. */
  at: Point3
  w: number
  d: number
  h: number
  tone: ShadeName
  /** Short text printed on the front face (keep it under ~14 chars for w=3). */
  label?: string
  /** Print the label on the front face (default) or lying on the top face (for thin plates in rows). */
  labelOn?: 'front' | 'top'
  /** Where the block flies in from / out to, relative to `at`, in world units. */
  enterFrom?: Point3
  exitTo?: Point3
  /** Pulsing outline: the thing currently running. */
  active?: boolean
}

const spring = { type: 'spring', stiffness: 260, damping: 26, mass: 0.9 } as const

/**
 * An extruded isometric box. Geometry is drawn at the origin and the whole group is
 * moved in screen space, so motion can animate position changes (queue shifts,
 * stack pushes) with a single spring. Use inside <AnimatePresence> with a stable key.
 */
export function IsoBlock({ at, w, d, h, tone, label, labelOn = 'front', enterFrom, exitTo, active = false }: IsoBlockProps) {
  // Respects MotionConfig: the app's 'user' setting, and 'always' in the player's hidden crop probe.
  const reduce = useReducedMotionConfig()
  const s = shades[tone]
  const pos = toIso(at)
  const from = toIso({ x: at.x + (enterFrom?.x ?? 0), y: at.y + (enterFrom?.y ?? 0), z: (at.z ?? 0) + (enterFrom?.z ?? 2) })
  const to = toIso({ x: at.x + (exitTo?.x ?? 0), y: at.y + (exitTo?.y ?? 0), z: (at.z ?? 0) + (exitTo?.z ?? 2) })

  const top = pts([
    { x: 0, y: 0, z: h },
    { x: w, y: 0, z: h },
    { x: w, y: d, z: h },
    { x: 0, y: d, z: h },
  ])
  const front = pts([
    { x: 0, y: d, z: h },
    { x: w, y: d, z: h },
    { x: w, y: d, z: 0 },
    { x: 0, y: d, z: 0 },
  ])
  const side = pts([
    { x: w, y: 0, z: h },
    { x: w, y: d, z: h },
    { x: w, y: d, z: 0 },
    { x: w, y: 0, z: 0 },
  ])
  const outline = pts([
    { x: 0, y: 0, z: h },
    { x: w, y: 0, z: h },
    { x: w, y: 0, z: 0 },
    { x: w, y: d, z: 0 },
    { x: 0, y: d, z: 0 },
    { x: 0, y: d, z: h },
  ])
  // A label that would run past the face shrinks to fit (JetBrains Mono advances 0.6 em, plus a margin; one x unit is ~35.8 px
  // along the face), never below 9 px. Scenes should still size plates for their labels; this catches the stragglers.
  const room = (w - 0.2) * 35.78 - 3
  const fontSize = label ? Math.max(9, Math.min(11.5, room / ([...label].length * 0.62))) : 11.5
  const labelAt = labelOn === 'top' ? toIso({ x: 0.2, y: d / 2, z: h }) : toIso({ x: 0.22, y: d, z: h / 2 })

  return (
    <motion.g
      initial={reduce ? { x: pos.sx, y: pos.sy, opacity: 0 } : { x: from.sx, y: from.sy, opacity: 0 }}
      animate={{ x: pos.sx, y: pos.sy, opacity: 1 }}
      exit={reduce ? { opacity: 0, transition: { duration: 0 } } : { x: to.sx, y: to.sy, opacity: 0, transition: { duration: 0.32, ease: [0.4, 0, 1, 1] } }}
      transition={reduce ? { duration: 0 } : spring}
    >
      <polygon points={side} fill={s.right} />
      <polygon points={front} fill={s.left} />
      <polygon points={top} fill={s.top} />
      <polygon points={top} fill="none" stroke={s.edge} strokeOpacity={0.55} strokeWidth={1} />
      {active && (
        <motion.polygon
          points={outline}
          fill="none"
          stroke={s.edge}
          strokeWidth={2}
          initial={{ opacity: 0.3 }}
          animate={reduce ? { opacity: 1 } : { opacity: [0.35, 1, 0.35] }}
          transition={reduce ? { duration: 0 } : { duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
        />
      )}
      {label && (
        <g transform={`translate(${labelAt.sx} ${labelAt.sy})`}>
          <text
            transform={labelOn === 'top' ? FLOOR_TEXT_X : FACE_TEXT_X}
            fill={s.ink}
            fontFamily="var(--font-mono)"
            fontSize={fontSize}
            fontWeight={600}
            dominantBaseline="central"
          >
            {label}
          </text>
        </g>
      )}
    </motion.g>
  )
}
