import { toIso, type ShadeName } from '../iso'

/**
 * One block of a lesson card's scene: [x, y, z, w, d, h, tone?, 'ghost'?] in world units on a 4 × 4 floor.
 * tone null or left out = the lesson's own tone; 'ghost' = drawn faint and dashed (where something was or will be).
 * List blocks back to front: lower x + y first, lower z first.
 */
export type Piece = readonly [number, number, number, number, number, number, (ShadeName | null)?, 'ghost'?]
export type SceneSpec = readonly Piece[]

/** The picture's viewBox (screen px): a 4 × 4 floor with room above it. */
export const VIEW = { x: -132, y: -62, w: 264, h: 190 }

/** Development check: every corner of every block must sit inside the picture. Returns problems as text. */
export function sceneProblems(scene: SceneSpec): string[] {
  const out: string[] = []
  scene.forEach(([x, y, z, w, d, h], i) => {
    for (const p of [
      { x, y, z: z + h },
      { x: x + w, y: y + d, z },
      { x: x + w, y, z },
      { x, y: y + d, z },
    ]) {
      const { sx, sy } = toIso(p)
      if (sx < VIEW.x + 4 || sx > VIEW.x + VIEW.w - 4 || sy < VIEW.y + 4 || sy > VIEW.y + VIEW.h - 4) {
        out.push(`block ${i + 1} reaches outside the picture`)
        break
      }
    }
  })
  return out
}
