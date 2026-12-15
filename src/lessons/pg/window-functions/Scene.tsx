import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, IsoRing, viewBoxFor, type ShadeName } from '../../../iso'
import type { RowState, Step } from './steps'

/*
 * Floor plan (world units), 12 × 9. The query result is a table seen from above: one thin plate per row along +y
 * (name, team, pts), the window columns computed this step as small plates to its right, their headers on a row
 * behind. The clause or plan the step is about stands on a pad at the back right.
 *
 *   result      x 0.3..7.5   y 1.2..8.2   headers at y 1.4, rows from y 2.3 every 0.95, cells from x 3.6 every 1.2
 *   clause      x 8.2..11.8  y 0.3..4.3   up to four plates, top to bottom
 */
const COLS = 12
const ROWS = 9
const ROW_Y = (i: number) => 2.3 + i * 0.95
const CELL_X = (k: number) => 3.6 + k * 1.2
const SIDE = { x: 8.2, y: 0.3 }

const ROW_TONE: Record<RowState, ShadeName> = { rest: 'macro', focus: 'stack', kept: 'micro', out: 'neutral' }
const SIDE_TONE: Record<Step['side'][number]['tone'], ShadeName> = { clause: 'stack', node: 'macro', error: 'webapi' }

export function Scene({ step }: { step: Step }) {
  const { cols, rows, side, error } = step
  const errorAt = side.findIndex((s) => s.tone === 'error')

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2)}
      className="h-auto w-full"
      role="img"
      aria-label={`${side.length ? `${side.map((s) => s.label).join(', ')}. ` : ''}Rows: ${rows
        .map((r) => `${r.label}${r.cells.length ? ` (${cols.map((c, k) => `${c} ${r.cells[k]}`).join(', ')})` : ''}${
          r.state === 'out' ? ' filtered out' : ''
        }`)
        .join('; ')}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={SIDE.x} y={SIDE.y} w={3.6} d={4} tone="stack" label="query" active={side.length > 0} />
      <IsoPad x={0.3} y={1.2} w={7.2} d={7} tone="macro" label="scores" active />

      {error && errorAt >= 0 && (
        <IsoRing cx={SIDE.x + 1.8} cy={SIDE.y + 0.55 + errorAt * 0.95} r={1.6} spinning={false} tone="alert" />
      )}
      <AnimatePresence>
        {side.map((s, i) => (
          <IsoBlock
            key={`side-${s.label}`}
            at={{ x: SIDE.x + 0.2, y: SIDE.y + 0.2 + i * 0.95, z: 0 }}
            w={3.2}
            d={0.75}
            h={s.tone === 'node' ? 0.4 : 0.2}
            tone={SIDE_TONE[s.tone]}
            label={s.label}
            labelOn="top"
            active={s.tone === 'error'}
            enterFrom={{ x: 0, y: 0, z: 1 }}
            exitTo={{ x: 0, y: 0, z: 1 }}
          />
        ))}
      </AnimatePresence>

      <AnimatePresence>
        {cols.map((c, k) => (
          <IsoBlock
            key={`head-${c}`}
            at={{ x: CELL_X(k), y: 1.4, z: 0 }}
            w={1}
            d={0.6}
            h={0.1}
            tone="neutral"
            label={c}
            labelOn="top"
            enterFrom={{ x: 0, y: 0, z: 1 }}
            exitTo={{ x: 0, y: 0, z: 1 }}
          />
        ))}
      </AnimatePresence>

      {rows.map((r, i) => (
        <g key={`row-${r.id}`}>
          <IsoBlock
            at={{ x: 0.5, y: ROW_Y(i), z: 0 }}
            w={2.8}
            d={0.7}
            h={0.3}
            tone={ROW_TONE[r.state]}
            label={r.label}
            labelOn="top"
            active={r.state === 'focus'}
          />
          <AnimatePresence>
            {r.cells.map((v, k) => (
              <IsoBlock
                key={`cell-${r.id}-${cols[k]}`}
                at={{ x: CELL_X(k), y: ROW_Y(i), z: 0 }}
                w={1}
                d={0.7}
                h={0.3}
                tone={ROW_TONE[r.state]}
                label={v}
                labelOn="top"
                enterFrom={{ x: 0, y: 0, z: 1 }}
                exitTo={{ x: 0, y: 0, z: 1 }}
              />
            ))}
          </AnimatePresence>
        </g>
      ))}
    </svg>
  )
}
