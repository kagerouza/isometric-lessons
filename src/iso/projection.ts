/**
 * 2:1 dimetric ("pixel isometric") projection.
 *
 * World axes: +x runs to the screen's lower right, +y to the lower left, +z up.
 * One tile is TILE_W wide and TILE_H tall on screen; one unit of z is Z_UNIT px.
 * The viewer looks from +x/+y, so the visible side faces of a box are its
 * x+w face (right) and its y+d face (left/front).
 */
export const TILE_W = 64
export const TILE_H = 32
export const Z_UNIT = 32

export interface Point3 {
  x: number
  y: number
  z?: number
}

export interface Point2 {
  sx: number
  sy: number
}

export function toIso({ x, y, z = 0 }: Point3): Point2 {
  return {
    sx: (x - y) * (TILE_W / 2),
    sy: (x + y) * (TILE_H / 2) - z * Z_UNIT,
  }
}

export function pts(points: Point3[]): string {
  return points
    .map((p) => {
      const { sx, sy } = toIso(p)
      return `${round(sx)},${round(sy)}`
    })
    .join(' ')
}

/** Painter's-algorithm key: draw lower values first. */
export function depth({ x, y, z = 0 }: Point3): number {
  return x + y + z * 0.01
}

/** SVG transform that lays text flat on the floor, reading along +x. */
export const FLOOR_TEXT_X = 'matrix(0.894 0.447 -0.894 0.447 0 0)'
/** SVG transform that lays text flat on the floor, reading along -y (toward the upper right). */
export const FLOOR_TEXT_Y = 'matrix(0.894 -0.447 0.894 0.447 0 0)'
/** SVG transform that pastes text onto a box's front (y+d) face, reading along +x. */
export const FACE_TEXT_X = 'matrix(0.894 0.447 0 1 0 0)'

/** Screen-space bounds of a floor of cols × rows tiles, plus headroom for z. */
export function viewBoxFor(cols: number, rows: number, maxZ = 4, pad = 24): string {
  const corners = [
    toIso({ x: 0, y: 0, z: maxZ }),
    toIso({ x: cols, y: 0 }),
    toIso({ x: 0, y: rows }),
    toIso({ x: cols, y: rows }),
  ]
  const minX = Math.min(...corners.map((c) => c.sx)) - pad
  const maxX = Math.max(...corners.map((c) => c.sx)) + pad
  const minY = Math.min(...corners.map((c) => c.sy)) - pad
  const maxY = Math.max(...corners.map((c) => c.sy)) + pad
  return `${round(minX)} ${round(minY)} ${round(maxX - minX)} ${round(maxY - minY)}`
}

function round(n: number) {
  return Math.round(n * 100) / 100
}
