import { IsoBlock, IsoGrid, viewBoxFor, type ShadeName } from '../../../iso'
import type { Step, Value, ValueState } from './steps'

/*
 * Floor plan (world units). Sample values sit on two anti-diagonal rows, so each row is level
 * on screen. The plate behind them names the set in focus; colour says who is inside it.
 *
 *   set plate   centre (2.9, 0.9), w 4.8           (behind both rows)
 *   row 1       'a' (1.3, 6.1) · 'b' (3.0, 4.4) · 'c' (4.7, 2.7) · 'hi' (6.4, 1.0)
 *   row 2       42 (2.6, 7.6) · bob (4.3, 5.9) · ada (6.0, 4.2) · {age} (7.7, 2.5)
 *   values      w 1.4, d 1.0; each step is (+1.7, -1.7) along the row
 */
const COLS = 9
const ROWS = 8.6
const BLOCK = { w: 1.4, d: 1.0, h: 0.6 }
const PLATE = { w: 4.8, d: 1.0, h: 0.25 }
const PLATE_CENTRE = { x: 2.9, y: 0.9 }

const CENTRE: Record<Value, { x: number; y: number }> = {
  a: { x: 1.3, y: 6.1 },
  b: { x: 3.0, y: 4.4 },
  c: { x: 4.7, y: 2.7 },
  hi: { x: 6.4, y: 1.0 },
  n42: { x: 2.6, y: 7.6 },
  bob: { x: 4.3, y: 5.9 },
  ada: { x: 6.0, y: 4.2 },
  age: { x: 7.7, y: 2.5 },
}
const LABEL: Record<Value, string> = {
  a: "'a'",
  b: "'b'",
  c: "'c'",
  hi: "'hi'",
  n42: '42',
  bob: 'bob',
  ada: 'ada',
  age: '{age}',
}
// Back row first, then the front row: painter's order.
const ORDER: Value[] = ['a', 'b', 'c', 'hi', 'n42', 'bob', 'ada', 'age']

const toneOf: Record<ValueState, ShadeName> = {
  in: 'macro',
  out: 'neutral',
  ok: 'micro',
  error: 'webapi',
}

const corner = (c: { x: number; y: number }, s: { w: number; d: number }) => ({ x: c.x - s.w / 2, y: c.y - s.d / 2, z: 0 })

export function Scene({ step }: { step: Step }) {
  const { values } = step
  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Set: ${step.plate}. ${ORDER.map((v) => `${LABEL[v]}: ${values[v]}`).join(', ')}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />

      <IsoBlock at={corner(PLATE_CENTRE, PLATE)} {...PLATE} tone="stack" label={step.plate} labelOn="top" />

      {ORDER.map((v) => (
        <IsoBlock
          key={`value-${v}`}
          at={corner(CENTRE[v], BLOCK)}
          {...BLOCK}
          tone={toneOf[values[v]]}
          label={LABEL[v]}
          active={values[v] === 'ok' || values[v] === 'error'}
        />
      ))}
    </svg>
  )
}
