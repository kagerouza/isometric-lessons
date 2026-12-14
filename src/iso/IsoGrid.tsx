import { pts } from './projection'
import { floor } from './theme'

interface IsoGridProps {
  cols: number
  rows: number
}

/** The floor: a filled diamond with one line per tile edge. */
export function IsoGrid({ cols, rows }: IsoGridProps) {
  const lines = []
  for (let x = 0; x <= cols; x++) {
    lines.push(<polyline key={`x${x}`} points={pts([{ x, y: 0 }, { x, y: rows }])} />)
  }
  for (let y = 0; y <= rows; y++) {
    lines.push(<polyline key={`y${y}`} points={pts([{ x: 0, y }, { x: cols, y }])} />)
  }
  return (
    <g aria-hidden="true" data-iso-floor="">
      <polygon
        points={pts([
          { x: 0, y: 0 },
          { x: cols, y: 0 },
          { x: cols, y: rows },
          { x: 0, y: rows },
        ])}
        fill={floor.fill}
      />
      <g stroke={floor.grid} strokeWidth={1} fill="none">
        {lines}
      </g>
    </g>
  )
}
