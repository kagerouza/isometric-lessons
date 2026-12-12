import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, viewBoxFor, type ShadeName } from '../../../iso'
import type { Fn, Step } from './steps'

/*
 * Floor plan (world units), 12 × 10. One small cell = one steps++.
 *
 *   first          x 0.3..1.1,  y 0.3..1.1     one cell
 *   sum            x 1.9..,     y 0.3..1.1     one cell per element, along +x (pitch 0.42)
 *   dup            x 1.9..,     y 2.3..        cell (i, j) for every pair i < j: column j, row i, so the pairs
 *                                              fill the triangle above the diagonal of an n × n square
 *   counters       x 9.2..11.8, y 0.3..4.8     n, then each function's step count
 *
 * The sum and dup pads are sized to the current n (16 cells = 6.72 units), so the floor stays tight.
 * Cell ids stay the same across rounds: when n doubles, the old cells stay and the new ones drop in.
 */
const COLS = 12
const ROWS = 10
const P = 0.42
const CELL = 0.34
const SUM_X = 2.0
const DUP_Y = 2.4

interface Cell {
  id: string
  fn: Fn
  x: number
  y: number
}

function cells(n: number, ran: Fn[]): Cell[] {
  const out: Cell[] = []
  if (ran.includes('first')) out.push({ id: 'first-0', fn: 'first', x: 0.52, y: 0.52 })
  if (ran.includes('sum')) for (let i = 0; i < n; i++) out.push({ id: `sum-${i}`, fn: 'sum', x: SUM_X + i * P, y: 0.52 })
  if (ran.includes('dup'))
    for (let i = 0; i < n; i++)
      for (let j = i + 1; j < n; j++) out.push({ id: `dup-${i}-${j}`, fn: 'dup', x: SUM_X + j * P, y: DUP_Y + i * P })
  return out.sort((a, b) => a.x + a.y - (b.x + b.y))
}

const count = (fn: Fn, n: number) => (fn === 'first' ? 1 : fn === 'sum' ? n : (n * (n - 1)) / 2)
const GROWTH: Record<Fn, ShadeName> = { first: 'micro', sum: 'macro', dup: 'webapi' }

export function Scene({ step }: { step: Step }) {
  const { n, ran, focus, verdict } = step
  const span = n * P + 0.2
  const tone = (fn: Fn): ShadeName => (verdict ? GROWTH[fn] : fn === focus ? 'stack' : 'macro')
  const list = cells(n, ran)

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 1.5)}
      className="h-auto w-full"
      role="img"
      aria-label={`n = ${n}. ${(['first', 'sum', 'dup'] as Fn[])
        .map((f) => `${f}: ${ran.includes(f) ? count(f, n) : 'not run'}`)
        .join(', ')}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={0.3} y={0.3} w={0.8} d={0.8} tone="neutral" label="first" active={focus === 'first'} />
      <IsoPad x={1.9} y={0.3} w={span} d={0.8} tone="neutral" label="sum" active={focus === 'sum'} />
      <IsoPad x={1.9} y={2.3} w={span} d={span} tone="neutral" label="dup: pairs i < j" active={focus === 'dup'} />

      <AnimatePresence>
        {list.map((c) => (
          <IsoBlock
            key={c.id}
            at={{ x: c.x, y: c.y, z: 0 }}
            w={CELL}
            d={CELL}
            h={0.22}
            tone={tone(c.fn)}
            enterFrom={{ x: 0, y: 0, z: 1.2 }}
            exitTo={{ x: 0, y: 0, z: 0.8 }}
          />
        ))}
      </AnimatePresence>

      <IsoBlock key="ctr-n" at={{ x: 9.2, y: 0.3, z: 0 }} w={2.6} d={0.9} h={0.3} tone="neutral" label={`n = ${n}`} labelOn="top" />
      {(['first', 'sum', 'dup'] as Fn[]).map((f, i) => (
        <IsoBlock
          key={`ctr-${f}`}
          at={{ x: 9.2, y: 1.5 + i * 1.2, z: 0 }}
          w={2.6}
          d={0.9}
          h={0.3}
          tone={ran.includes(f) ? (verdict ? GROWTH[f] : f === focus ? 'stack' : 'macro') : 'neutral'}
          label={`${f} ${ran.includes(f) ? count(f, n) : '–'}`}
          labelOn="top"
          active={f === focus}
        />
      ))}
    </svg>
  )
}
