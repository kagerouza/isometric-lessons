import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoLink, IsoPad, IsoRing, shades, viewBoxFor, type ShadeName } from '../../../iso'
import type { Commit, Ref, Repo, Step } from './steps'

/*
 * Floor plan (world units), 12 × 10. Three repositories on pads stepping (+3.8, −2.6) so they read nearly level on
 * screen. Each pad holds its history, oldest commit at the back, parents joined by links, and its refs as thin plates
 * at the front.
 *
 *   pad 0    x 0.3..3.9   y 5.4..9.8
 *   pad 1    x 4.1..7.7   y 2.8..7.2
 *   pad 2    x 7.9..11.5  y 0.2..4.6
 */
const COLS = 12
const ROWS = 10
const PADS = [
  { x: 0.3, y: 5.4 },
  { x: 4.1, y: 2.8 },
  { x: 7.9, y: 0.2 },
]
const W = 3.6
const D = 4.4
const ROW = 0.75
const REF = 0.65

const COMMIT: Record<Commit['state'], ShadeName> = {
  rest: 'macro',
  new: 'stack',
  lost: 'webapi',
  gone: 'neutral',
}
const REFS: Record<Ref['state'], ShadeName> = { ok: 'micro', moved: 'stack', stale: 'neutral', risk: 'webapi' }

function describe(r: Repo) {
  return `${r.name}: ${r.commits.map((c) => `${c.label} (${c.state})`).join(', ') || 'empty'}; ${r.refs
    .map((f) => `${f.label} (${f.state})`)
    .join(', ')}`
}

export function Scene({ step }: { step: Step }) {
  const { repos } = step
  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.2)}
      className="h-auto w-full"
      role="img"
      aria-label={repos.map(describe).join('. ') + '.'}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      {repos.map((r, i) => (
        <IsoPad
          key={`pad-${i}`}
          x={PADS[i].x}
          y={PADS[i].y}
          w={W}
          d={D}
          tone={i === 1 ? 'macro' : 'micro'}
          label={r.name}
          active={r.commits.some((c) => c.state === 'new') || r.refs.some((f) => f.state === 'moved')}
        />
      ))}

      {/* Back to front: the right pad first. Links and alert rings before the plates they sit under. */}
      {[2, 1, 0].map((i) => {
        const r = repos[i]
        if (!r) return null
        const p = PADS[i]
        const cy = (k: number) => p.y + 0.3 + k * ROW
        const ry = (k: number) => p.y + D - 0.3 - (r.refs.length - k) * REF
        return (
          <g key={`repo-${i}`}>
            {r.commits.slice(1).map((c, k) => (
              <IsoLink
                key={`link-${i}-${c.id}`}
                from={{ x: p.x + 1.8, y: cy(k) + 0.6, z: 0 }}
                to={{ x: p.x + 1.8, y: cy(k + 1), z: 0 }}
                color={shades.neutral.edge}
              />
            ))}
            {r.commits.map((c, k) =>
              c.state === 'lost' ? (
                <IsoRing
                  key={`ring-${i}-${c.id}`}
                  cx={p.x + 1.8}
                  cy={cy(k) + 0.3}
                  r={0.8}
                  spinning={false}
                  tone="alert"
                />
              ) : null,
            )}
            {r.refs.map((f, k) =>
              f.state === 'risk' ? (
                <IsoRing
                  key={`ring-${i}-${f.id}`}
                  cx={p.x + 1.8}
                  cy={ry(k) + 0.27}
                  r={0.8}
                  spinning={false}
                  tone="alert"
                />
              ) : null,
            )}
            <AnimatePresence mode="popLayout">
              {r.commits.map((c, k) => (
                <IsoBlock
                  key={`c-${i}-${c.id}`}
                  at={{ x: p.x + 0.2, y: cy(k), z: 0 }}
                  w={3.2}
                  d={0.6}
                  h={c.state === 'gone' ? 0.12 : 0.35}
                  tone={COMMIT[c.state]}
                  label={c.label}
                  labelOn="top"
                  active={c.state === 'new'}
                  enterFrom={{ x: 0, y: -0.8, z: 0.8 }}
                  exitTo={{ x: 0, y: 0, z: 1 }}
                />
              ))}
            </AnimatePresence>
            <AnimatePresence mode="popLayout">
              {r.refs.map((f, k) => (
                <IsoBlock
                  key={`r-${i}-${f.id}`}
                  at={{ x: p.x + 0.2, y: ry(k), z: 0 }}
                  w={3.2}
                  d={0.55}
                  h={0.1}
                  tone={REFS[f.state]}
                  label={f.label}
                  labelOn="top"
                  active={f.state === 'moved'}
                  enterFrom={{ x: 0, y: 0.6, z: 0.6 }}
                  exitTo={{ x: 0, y: 0, z: 1 }}
                />
              ))}
            </AnimatePresence>
          </g>
        )
      })}
    </svg>
  )
}
