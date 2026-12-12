import { IsoBlock, IsoGrid, IsoPad, viewBoxFor, type ShadeName } from '../../../iso'
import { CUSTOMERS, DATES, type Mark, type Step } from './steps'

/*
 * Floor plan (world units), 11 × 9. The index on (customer, created) is three customer runs, stepping (+3.4, −1.7)
 * so they read nearly level; inside each run the entries are thin plates sorted by date, oldest at the back. The
 * heap is a long pad along the front, and the plan's top node a plate in front of it.
 *
 *   run i      x 0.3 + 3.4i .. + 3.0    y 0.3 + 1.7(2 − i) .. + 3.0
 *   entry j    y + 0.3 + 0.65j, depth 0.5
 *   heap       x 0.3..10.4              y 7.0..8.6
 */
const COLS = 11
const ROWS = 9
const RX = (i: number) => 0.3 + i * 3.4
const RY = (i: number) => 0.3 + (2 - i) * 1.7

const TONE: Record<Mark, ShadeName> = { rest: 'macro', range: 'stack', hit: 'micro', want: 'stack' }
const HEAP: Record<Step['heap'], ShadeName> = { rest: 'neutral', some: 'micro', all: 'webapi' }

export function Scene({ step }: { step: Step }) {
  const { marks, heap, plan } = step
  const mark = (c: number, d: string): Mark => marks[`${c}-${d}`] ?? 'rest'

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 1.2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Index on (customer, created).${
        Object.keys(marks).length ? ` Entries in focus: ${Object.keys(marks).join(', ')}.` : ''
      } Heap: ${heap === 'all' ? 'every page read' : heap === 'some' ? 'only matching pages read' : 'at rest'}.${
        plan ? ` Plan: ${plan}.` : ''
      }`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      {CUSTOMERS.map((c, i) => (
        <g key={c}>
          <IsoPad
            x={RX(i)}
            y={RY(i)}
            w={3}
            d={3}
            tone="macro"
            label={`customer ${c}`}
            active={DATES.some((d) => mark(c, d) !== 'rest')}
          />
          {DATES.map((d, j) => (
            <IsoBlock
              key={`${c}-${d}`}
              at={{ x: RX(i) + 0.2, y: RY(i) + 0.3 + j * 0.65, z: 0 }}
              w={2.6}
              d={0.5}
              h={mark(c, d) === 'rest' ? 0.15 : 0.3}
              tone={TONE[mark(c, d)]}
              label={`${c} · ${d}`}
              labelOn="top"
              active={mark(c, d) === 'hit'}
            />
          ))}
        </g>
      ))}

      <IsoPad x={0.3} y={7} w={10.1} d={1.6} tone="neutral" label="heap orders · 200,000 rows" active={heap !== 'rest'} />
      <IsoBlock
        at={{ x: 0.6, y: 7.3, z: 0 }}
        w={9.5}
        d={1}
        h={heap === 'all' ? 0.5 : 0.25}
        tone={HEAP[heap]}
        label={plan}
      />
    </svg>
  )
}
