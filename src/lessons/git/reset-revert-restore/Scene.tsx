import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoLink, IsoPad, IsoRing, shades, viewBoxFor, type ShadeName } from '../../../iso'
import type { Commit, Plate, Ref, Step } from './steps'

/*
 * Floor plan (world units), 12 × 9. History runs along +x, oldest at the left, in two lanes; the plates on the
 * front row are a.txt as the branch, the index and the folder hold it.
 *
 *   history   x 0.2..11.8  y 0.9..6.2   commit blocks (short id on top) at x = 0.4 + col × 2.0; lane 0 at y 1.4, lane 1
 *                                     at y 3.9; parent links on the floor; refs as thin plates just in front
 *   a.txt in  x 0.2..11.8  y 7.1..8.8   one plate per entry, side by side
 */
const COLS = 12
const ROWS = 9
const LANE_Y = [1.4, 3.9]
const CW = 1.7
const CD = 1.0
const PLATE_W = 3.4
const cx = (c: Commit) => 0.4 + c.col * 2.0
const cy = (c: Commit) => LANE_Y[c.lane]

const COMMIT: Record<Commit['state'], ShadeName> = {
  rest: 'macro',
  focus: 'stack',
  good: 'micro',
  risk: 'webapi',
  gone: 'neutral',
}
const REF: Record<Ref['state'], ShadeName> = { branch: 'micro', focus: 'stack', risk: 'webapi' }
const PLATE: Record<Plate['state'], ShadeName> = {
  plain: 'neutral',
  ok: 'micro',
  stored: 'macro',
  focus: 'stack',
  risk: 'webapi',
}

export function Scene({ step }: { step: Step }) {
  const { commits, links, refs, plates, rings = [] } = step
  const byId = new Map(commits.map((c) => [c.id, c]))
  // Refs on the same commit stack forward, one plate deep each.
  const seen = new Map<string, number>()
  const placed = refs.map((r) => {
    const n = seen.get(r.at) ?? 0
    seen.set(r.at, n + 1)
    return { r, c: byId.get(r.at), n }
  })
  const plateX = (i: number) => 0.4 + i * (PLATE_W + 0.3)

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.2)}
      className="h-auto w-full"
      role="img"
      aria-label={`History: ${commits.map((c) => `${c.id} (${c.state})`).join(', ')}. Refs: ${refs
        .map((r) => `${r.label} at ${r.at}`)
        .join(', ')}. ${plates.map((p) => p.label).join(', ')}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={0.2} y={0.9} w={COLS - 0.4} d={5.3} tone="macro" label="history" active={commits.length > 0} />
      <IsoPad x={0.2} y={7.1} w={COLS - 0.4} d={1.7} tone="micro" label="a.txt in" active={plates.length > 0} />

      {/* Links first, then rings, then blocks, so blocks cover link ends and rings sit under the plates. */}
      {links.map(([from, to]) => {
        const a = byId.get(from)
        const b = byId.get(to)
        if (!a || !b) return null
        return (
          <IsoLink
            key={`${from}-${to}`}
            from={{ x: cx(a) + CW, y: cy(a) + CD / 2 }}
            to={{ x: cx(b), y: cy(b) + CD / 2 }}
            color={shades.neutral.edge}
          />
        )
      })}
      {rings.map((id) => {
        const c = byId.get(id)
        if (c)
          return (
            <IsoRing key={`ring-${id}`} cx={cx(c) + CW / 2} cy={cy(c) + CD / 2} r={1.1} spinning={false} tone="alert" />
          )
        const i = plates.findIndex((p) => p.id === id)
        if (i < 0) return null
        return (
          <IsoRing key={`ring-${id}`} cx={plateX(i) + PLATE_W / 2} cy={7.5} r={1.2} spinning={false} tone="alert" />
        )
      })}

      <AnimatePresence mode="popLayout">
        {commits.map((c) => (
          <IsoBlock
            key={c.id}
            at={{ x: cx(c), y: cy(c), z: 0 }}
            w={CW}
            d={CD}
            h={c.state === 'gone' ? 0.25 : 0.5}
            tone={COMMIT[c.state]}
            label={c.id}
            labelOn="top"
            active={c.state === 'focus'}
            enterFrom={{ x: -1.5, y: 0, z: 0.8 }}
            exitTo={{ x: 0, y: 0, z: 1 }}
          />
        ))}
      </AnimatePresence>

      <AnimatePresence>
        {placed.map(({ r, c, n }) =>
          c ? (
            <IsoBlock
              key={r.id}
              at={{ x: cx(c), y: cy(c) + CD + 0.15 + n * 0.65, z: 0 }}
              w={CW}
              d={0.55}
              h={0.1}
              tone={REF[r.state]}
              label={r.label}
              labelOn="top"
              active={r.state === 'focus'}
              enterFrom={{ x: 0, y: 0.8, z: 0.4 }}
              exitTo={{ x: 0, y: 0.8, z: 0.4 }}
            />
          ) : null,
        )}
      </AnimatePresence>

      <AnimatePresence>
        {plates.map((p, i) => (
          <IsoBlock
            key={p.id}
            at={{ x: plateX(i), y: 7.45, z: 0 }}
            w={PLATE_W}
            d={1.0}
            h={p.state === 'focus' || p.state === 'risk' ? 0.4 : 0.2}
            tone={PLATE[p.state]}
            label={p.label}
            labelOn="top"
            active={p.state === 'focus'}
            enterFrom={{ x: 0, y: 0.8, z: 0.4 }}
            exitTo={{ x: 0, y: 0, z: 1 }}
          />
        ))}
      </AnimatePresence>
    </svg>
  )
}
