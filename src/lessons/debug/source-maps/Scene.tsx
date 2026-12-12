import { AnimatePresence } from 'motion/react'
import { IsoArrow, IsoBlock, IsoGrid, IsoPad, IsoRing, shades, viewBoxFor, type ShadeName } from '../../../iso'
import { SEGS, type Step } from './steps'

/*
 * Floor plan (world units), 13 × 8. One column per mapping segment, in bundle order along +x; three rows from back
 * to front, so a column reads as "bundle position → VLQ segment → source position".
 *
 *   segment k     x 0.4 + 1.35k .. + 1.25
 *   app.min.js    y 0.3 .. 1.7    the bundle line:col each segment starts at
 *   mappings      y 2.9 .. 4.3    the segment's VLQ text
 *   src/user.js   y 5.5 .. 6.9    the decoded source line:col
 *
 * The gap between rows leaves room for each pad's label.
 *
 * Rows only rise 0.3, so nothing hides a label. The focused column gets arrows from row to row.
 */
const COLS = 13
const ROWS = 8
const X = (k: number) => 0.4 + k * 1.35
const W = 1.25
const ROW_Y = [0.5, 3.1, 5.7]

export function Scene({ step }: { step: Step }) {
  const { rows, focus, ruledOut = [], threw, found } = step

  const tone = (row: number, k: number): ShadeName => {
    if (row === 0 && k === threw) return 'webapi'
    if (row === 2 && k === found) return 'micro'
    if (k === focus) return 'stack'
    if (ruledOut.includes(k)) return 'neutral'
    return row === 1 ? 'macro' : 'neutral'
  }
  const label = (row: number, k: number) =>
    row === 0 ? `1:${SEGS[k].col}` : row === 1 ? SEGS[k].vlq : SEGS[k].src.split(' ')[0]

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 1.6)}
      className="h-auto w-full"
      role="img"
      aria-label={`Bundle positions${rows > 1 ? ', their mapping segments' : ''}${
        rows > 2 ? ' and source positions' : ''
      }.${threw !== undefined ? ` The error is at column ${SEGS[threw].col}.` : ''}${
        found !== undefined ? ` It maps to src/user.js ${SEGS[found].src}.` : ''
      }`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={0.3} y={0.3} w={12.3} d={1.4} tone="neutral" label="app.min.js · line 1" active={rows === 1} />
      <IsoPad x={0.3} y={2.9} w={12.3} d={1.4} tone="macro" label="mappings" active={rows === 2} />
      <IsoPad x={0.3} y={5.5} w={12.3} d={1.4} tone="micro" label="src/user.js" active={found !== undefined} />

      {threw !== undefined && <IsoRing cx={X(threw) + W / 2} cy={1.0} r={0.9} spinning={false} tone="alert" />}

      <AnimatePresence>
        {[0, 1, 2].flatMap((row) =>
          row < rows
            ? SEGS.map((_, k) => (
                <IsoBlock
                  key={`r${row}-${k}`}
                  at={{ x: X(k), y: ROW_Y[row], z: 0 }}
                  w={W}
                  d={1.0}
                  h={0.3}
                  tone={tone(row, k)}
                  label={label(row, k)}
                  labelOn="top"
                  active={k === focus}
                  enterFrom={{ x: 0, y: -1.5, z: 0.6 }}
                  exitTo={{ x: 0, y: -1.5, z: 0.6 }}
                />
              ))
            : [],
        )}
      </AnimatePresence>

      {focus !== undefined &&
        Array.from({ length: rows - 1 }, (_, row) => (
          <IsoArrow
            key={`arrow-${row}-${focus}`}
            from={{ x: X(focus) + W, y: ROW_Y[row] + 1.0, z: 0.3 }}
            to={{ x: X(focus) + W, y: ROW_Y[row + 1], z: 0.3 }}
            color={shades.stack.left}
            arc={0.4}
          />
        ))}
    </svg>
  )
}
