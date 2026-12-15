import { motion, useReducedMotionConfig } from 'motion/react'
import { FLOOR_TEXT_X, toIso } from './projection'
import { shades } from './theme'

interface IsoRingProps {
  cx: number
  cy: number
  r: number
  spinning: boolean
  label?: string
  /** 'alert': a solid, still coral ring for errors and "buffer full". It never loops. */
  tone?: 'loop' | 'alert'
}

/**
 * A circle lying on the floor (an ellipse on screen) with a travelling dash:
 * used for "the loop is turning" style indicators. With tone="alert" it is a still coral ring
 * that marks an error or a full buffer; `spinning` then only switches it between lit and dim.
 */
export function IsoRing({ cx, cy, r, spinning, label, tone = 'loop' }: IsoRingProps) {
  const alert = tone === 'alert'
  const ink = alert ? shades.webapi.left : '#e6edf5'
  const turning = spinning && !alert
  // Respects MotionConfig: the app's 'user' setting, and 'always' in the player's hidden crop probe.
  const reduce = useReducedMotionConfig()
  const c = toIso({ x: cx, y: cy })
  // A floor circle of radius r tiles projects to an ellipse with these radii.
  const rx = r * Math.SQRT2 * 32
  const ry = rx / 2
  const circumference = Math.PI * (3 * (rx + ry) - Math.sqrt((3 * rx + ry) * (rx + 3 * ry)))
  const labelAt = toIso({ x: cx - r + 0.1, y: cy + r + 0.45 })

  return (
    <g>
      <ellipse cx={c.sx} cy={c.sy} rx={rx} ry={ry} fill="none" stroke={alert ? 'rgba(251,113,133,0.16)' : 'rgba(230,237,245,0.12)'} strokeWidth={10} />
      <motion.ellipse
        cx={c.sx}
        cy={c.sy}
        rx={rx}
        ry={ry}
        fill="none"
        stroke={ink}
        strokeWidth={3}
        strokeLinecap="round"
        strokeDasharray={alert ? undefined : `${circumference * 0.22} ${circumference * 0.78}`}
        animate={
          turning && !reduce
            ? { strokeDashoffset: [0, -circumference], opacity: 1 }
            : { strokeDashoffset: 0, opacity: spinning ? 1 : 0.25 }
        }
        transition={turning && !reduce ? { duration: 1.4, ease: 'linear', repeat: Infinity } : { duration: 0.3 }}
      />
      {label && (
        <g transform={`translate(${labelAt.sx} ${labelAt.sy})`}>
          <text
            transform={FLOOR_TEXT_X}
            fill={ink}
            fillOpacity={spinning ? 1 : 0.55}
            fontFamily="var(--font-mono)"
            fontSize={11}
            fontWeight={600}
            letterSpacing="0.08em"
          >
            {label.toUpperCase()}
          </text>
        </g>
      )}
    </g>
  )
}
