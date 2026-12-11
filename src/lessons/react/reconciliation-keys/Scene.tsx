import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoLink, depth, shades, viewBoxFor, type ShadeName } from '../../../iso'
import type { RowView, Step, Tone } from './steps'

/*
 * Floor plan (world units). App sits at the back; the two lists are its children, so their
 * header plates sit on the anti-diagonal (same screen height). Each list's rows step forward by
 * (+1.4, +1.4), which on screen is straight down, so a list reads top to bottom.
 *
 *   App              centre (2.0, 2.0)            block 3 × 1.4
 *   key={i} header   centre (2.0, 5.2)            plate 3 × 1.2
 *   key={it.id}      centre (5.2, 2.0)            plate 3 × 1.2
 *   row k            header centre + 1.4·(k + 1)  plate 3 × 1.2, label on top
 *
 * Rows are keyed by fiber, not by position: a fiber that keeps its key keeps its block,
 * so index-keyed fibers stay put while id-keyed fibers slide down when Eggs is inserted.
 */
const COLS = 11
const ROWS = 10
const APP = { w: 3, d: 1.4, h: 0.7 }
const PLATE = { w: 3, d: 1.2, h: 0.25 }
const STEP = 1.4

const APP_C = { x: 2.0, y: 2.0 }
const HEAD = { idx: { x: 2.0, y: 5.2 }, ids: { x: 5.2, y: 2.0 } } as const
const HEAD_LABEL = { idx: 'key={i}', ids: 'key={it.id}' } as const

type Lane = keyof typeof HEAD

const toneOf: Record<Tone, ShadeName> = {
  idle: 'neutral',
  render: 'stack',
  done: 'macro',
  match: 'micro',
  dirty: 'webapi',
}

const corner = (c: { x: number; y: number }, s: { w: number; d: number }) => ({ x: c.x - s.w / 2, y: c.y - s.d / 2, z: 0 })
const rowCentre = (lane: Lane, pos: number) => ({ x: HEAD[lane].x + STEP * (pos + 1), y: HEAD[lane].y + STEP * (pos + 1) })
const rowLabel = (row: RowView) => `${row.key}: ${row.label} ${row.done ? '✓' : '○'}`

export function Scene({ step }: { step: Step }) {
  const { app, idx, ids } = step
  const rows = [
    ...idx.map((row) => ({ lane: 'idx' as const, row })),
    ...ids.map((row) => ({ lane: 'ids' as const, row })),
  ].sort((a, b) => depth(rowCentre(a.lane, a.row.pos)) - depth(rowCentre(b.lane, b.row.pos)))
  const lanes = (['idx', 'ids'] as const).filter((l) => (l === 'idx' ? idx : ids).length > 0)

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2)}
      className="h-auto w-full"
      role="img"
      aria-label={`App: ${app ?? 'not mounted'}. Index keys: ${idx.map(rowLabel).join(', ') || 'empty'}. Id keys: ${
        ids.map(rowLabel).join(', ') || 'empty'
      }.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />

      <AnimatePresence>
        {app &&
          lanes.map((l) => (
            <IsoLink key={`edge-${l}`} from={{ ...APP_C, z: 0 }} to={{ ...HEAD[l], z: 0 }} color={shades.neutral.edge} />
          ))}
      </AnimatePresence>

      <AnimatePresence>
        {app && (
          <IsoBlock
            key="app"
            at={corner(APP_C, APP)}
            {...APP}
            tone={toneOf[app]}
            label="App"
            active={app === 'render' || app === 'dirty'}
            enterFrom={{ x: 0, y: 0, z: 2 }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {lanes.map((l) => (
          <IsoBlock
            key={`head-${l}`}
            at={corner(HEAD[l], PLATE)}
            {...PLATE}
            tone="neutral"
            label={HEAD_LABEL[l]}
            labelOn="top"
            enterFrom={{ x: 0, y: 0, z: 1.5 }}
          />
        ))}
      </AnimatePresence>

      <AnimatePresence>
        {rows.map(({ lane, row }) => (
          <IsoBlock
            key={`${lane}-${row.fiber}`}
            at={corner(rowCentre(lane, row.pos), PLATE)}
            {...PLATE}
            tone={toneOf[row.tone]}
            label={rowLabel(row)}
            labelOn="top"
            active={row.tone === 'render' || row.tone === 'dirty'}
            enterFrom={{ x: -1, y: -1, z: 1.5 }}
          />
        ))}
      </AnimatePresence>
    </svg>
  )
}
