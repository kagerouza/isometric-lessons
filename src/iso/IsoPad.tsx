import { FLOOR_TEXT_X, pts, toIso } from './projection'
import { shades, type ShadeName } from './theme'

interface IsoPadProps {
  x: number
  y: number
  w: number
  d: number
  tone: ShadeName
  label?: string
  /** Highlight the pad (e.g. the zone the current step acts on). */
  active?: boolean
}

/** A flat, outlined zone on the floor with its name printed on the ground. */
export function IsoPad({ x, y, w, d, tone, label, active = false }: IsoPadProps) {
  const s = shades[tone]
  // The neutral 'left' shade is nearly the floor colour; use its lighter edge so the pad stays visible.
  const ink = tone === 'neutral' ? s.edge : s.left
  const labelAt = toIso({ x: x + 0.15, y: y + d + 0.55 })
  return (
    <g>
      <polygon
        points={pts([
          { x, y },
          { x: x + w, y },
          { x: x + w, y: y + d },
          { x, y: y + d },
        ])}
        fill={ink}
        fillOpacity={active ? 0.16 : 0.07}
        stroke={ink}
        strokeOpacity={active ? 0.9 : 0.45}
        strokeWidth={1.25}
        strokeDasharray={active ? undefined : '4 4'}
        style={{ transition: 'fill-opacity 260ms, stroke-opacity 260ms' }}
      />
      {label && (
        <g transform={`translate(${labelAt.sx} ${labelAt.sy})`}>
          <text
            transform={FLOOR_TEXT_X}
            fill={ink}
            fillOpacity={active ? 1 : 0.7}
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
