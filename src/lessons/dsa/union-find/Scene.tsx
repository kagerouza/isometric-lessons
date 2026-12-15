import { IsoBlock, IsoGrid, IsoLink, IsoPad, shades, viewBoxFor, type ShadeName } from '../../../iso'
import type { Step } from './steps'

/*
 * Floor plan (world units), 12 × 9. The forest is drawn from the parent array: machine i always keeps its
 * column along +x (x = 0.4 + i × 1.3), and its depth (hops to its root) moves it forward along +y
 * (y = 0.5 + depth × 1.9). Roots sit on the back row; a parent pointer is an IsoLink from a machine to its parent.
 *
 *   forest    x 0.2..12,  y 0.3..7.4   depth 0..3
 *   counters  y 7.8..8.6              groups on the left, hops on the right
 *
 * A root's height grows with the size of its group, so union by size is visible: the shorter tree goes under.
 * Blocks keep the id `m-<i>`, so a machine slides forward when its tree is hung under another, and back when
 * path compression re-points it at the root.
 */
const COLS = 12
const ROWS = 9
const NODE = { w: 1.0, d: 1.0 }
const colX = (i: number) => 0.4 + i * 1.3
const rowY = (depth: number) => 0.5 + depth * 1.9

export function Scene({ step }: { step: Step }) {
  const { parent, size, path, joined, compressed, same, groups, hops } = step

  const depth = (i: number) => {
    let d = 0
    while (parent[i] !== i) {
      i = parent[i]
      d++
    }
    return d
  }
  const at = parent.map((_, i) => ({ x: colX(i), y: rowY(depth(i)) }))
  const centre = (i: number) => ({ x: at[i].x + NODE.w / 2, y: at[i].y + NODE.d / 2, z: 0 })
  const onPath = (i: number) => !!path?.includes(i)

  const tone = (i: number): ShadeName => {
    if (compressed?.includes(i)) return 'micro'
    if (onPath(i)) return 'stack'
    if (same?.includes(i)) return 'micro'
    if (joined && joined[1] === i) return 'webapi'
    return 'macro'
  }
  const height = (i: number) => (parent[i] === i ? 0.35 + size[i] * 0.1 : 0.45)
  const order = parent.map((_, i) => i).sort((a, b) => at[a].x + at[a].y - (at[b].x + at[b].y))

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 1.5)}
      className="h-auto w-full"
      role="img"
      aria-label={`Parent array: ${parent.join(' ')}. Groups: ${groups}.${path ? ` Find path: ${path.join(' → ')}.` : ''}${
        hops ? ` ${hops}.` : ''
      }`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={0.2} y={0.3} w={11.7} d={7.2} tone="neutral" active={!!path || !!compressed} />

      {parent.map((p, i) => {
        if (p === i) return null
        const hot = onPath(i) && onPath(p)
        const fresh = compressed?.includes(i) || (joined && joined[1] === i)
        return (
          <IsoLink
            key={`link-${i}`}
            from={centre(i)}
            to={centre(p)}
            color={hot ? shades.stack.top : compressed?.includes(i) ? shades.micro.top : shades.neutral.edge}
            active={hot || !!fresh}
          />
        )
      })}

      {order.map((i) => (
        <IsoBlock
          key={`m-${i}`}
          at={{ x: at[i].x, y: at[i].y, z: 0 }}
          w={NODE.w}
          d={NODE.d}
          h={height(i)}
          tone={tone(i)}
          label={String(i)}
          active={onPath(i) || !!compressed?.includes(i)}
        />
      ))}

      <IsoBlock
        key="groups"
        at={{ x: 0.4, y: 7.9, z: 0 }}
        w={4}
        d={0.8}
        h={0.3}
        tone="neutral"
        label={`groups: ${groups}`}
      />
      {hops && (
        <IsoBlock
          key="hops"
          at={{ x: 5.0, y: 7.9, z: 0 }}
          w={4.4}
          d={0.8}
          h={0.3}
          tone={hops.endsWith('25') ? 'webapi' : hops.endsWith('13') ? 'micro' : 'stack'}
          label={hops}
        />
      )}
    </svg>
  )
}
