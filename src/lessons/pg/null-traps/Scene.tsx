import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, IsoRing, viewBoxFor, type ShadeName } from '../../../iso'
import type { Step, Verdict } from './steps'

/*
 * Floor plan (world units), 12 × 7.
 *
 *   coupons      x 0.3..3.3   y 0.3..2.7   its two values (10, NULL) as blocks
 *   orders       x 4.0..11.7  y 0.3..2.5   the three rows as blocks along +x
 *   verdicts     x 4.0..11.7  y 3.3..4.5   one plate per row in front of it: true / false / unknown
 *   expression   x 4.0..11.7  y 4.9..6.1   this step's condition on an amber plate
 *   result       x 0.3..3.3   y 4.2..6.4   what the query returned
 *
 * Everything that rises sits on the back row, so it never hides a plate label in front of it.
 */
const COLS = 12
const ROWS = 7
const ROWS_DATA = [
  { id: 'o1', label: '1 · 10', isNull: false },
  { id: 'o2', label: '2 · NULL', isNull: true },
  { id: 'o3', label: '3 · 30', isNull: false },
]
const COL_X = (i: number) => 4.3 + i * 2.5

const VERDICT_TONE: Record<Verdict, ShadeName> = {
  true: 'micro',
  counted: 'micro',
  false: 'neutral',
  skipped: 'neutral',
  unknown: 'webapi',
}

export function Scene({ step }: { step: Step }) {
  const { expr, verdicts, result, coupons } = step

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 1.6)}
      className="h-auto w-full"
      role="img"
      aria-label={`${expr ? `${expr}: ` : 'orders 1, 2, 3 with coupons 10, NULL, 30'}${
        verdicts ? verdicts.map((v, i) => `order ${i + 1} ${v}`).join(', ') : ''
      }${result ? `; result ${result}` : ''}`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={0.3} y={0.3} w={3} d={2.4} tone="macro" label="coupons" active={coupons} />
      <IsoPad x={4} y={0.3} w={7.7} d={2.2} tone="macro" label="orders: id · coupon" active />
      <IsoPad x={4} y={3.3} w={7.7} d={1.2} tone="neutral" label="where / count" active={!!verdicts} />
      <IsoPad x={0.3} y={4.2} w={3} d={2.2} tone="neutral" label="result" active={!!result} />

      <IsoBlock
        at={{ x: 0.6, y: 0.6, z: 0 }}
        w={1.1}
        d={1.6}
        h={0.6}
        tone={coupons ? 'micro' : 'macro'}
        label="10"
      />
      <IsoBlock
        at={{ x: 1.9, y: 0.6, z: 0 }}
        w={1.1}
        d={1.6}
        h={0.6}
        tone={coupons ? 'webapi' : 'neutral'}
        label="NULL"
        active={coupons}
      />

      {ROWS_DATA.map((r, i) => (
        <IsoBlock
          key={r.id}
          at={{ x: COL_X(i), y: 0.6, z: 0 }}
          w={2.1}
          d={1.5}
          h={0.7}
          tone={r.isNull ? 'neutral' : 'macro'}
          label={r.label}
          active={!!verdicts && (verdicts[i] === 'true' || verdicts[i] === 'counted')}
        />
      ))}

      <AnimatePresence>
        {verdicts?.map((v, i) => (
          <IsoBlock
            key={`v-${i}-${v}-${expr}`}
            at={{ x: COL_X(i), y: 3.5, z: 0 }}
            w={2.1}
            d={0.8}
            h={0.2}
            tone={VERDICT_TONE[v]}
            label={v}
            labelOn="top"
            enterFrom={{ x: 0, y: -1.5, z: 0.6 }}
            exitTo={{ x: 0, y: 0, z: 0.6 }}
          />
        ))}
      </AnimatePresence>

      <AnimatePresence>
        {expr && (
          <IsoBlock
            key={`expr-${expr}`}
            at={{ x: 4.3, y: 5.1, z: 0 }}
            w={7.1}
            d={0.8}
            h={0.2}
            tone="stack"
            label={expr}
            labelOn="top"
            enterFrom={{ x: 0, y: 1, z: 0.6 }}
            exitTo={{ x: 0, y: 0, z: 0.6 }}
          />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {result && (
          <IsoBlock
            key={`res-${result}-${expr}`}
            at={{ x: 0.5, y: 4.6, z: 0 }}
            w={2.6}
            d={1.2}
            h={0.5}
            tone={result === 'NULL' || result === 'count 0' ? 'webapi' : 'micro'}
            label={result}
            enterFrom={{ x: 3, y: 0, z: 0.8 }}
            exitTo={{ x: 0, y: 0, z: 0.8 }}
          />
        )}
      </AnimatePresence>
      {(result === 'count 0' || result === 'NULL') && (
        <IsoRing cx={1.8} cy={5.3} r={1.3} spinning={false} tone="alert" />
      )}
    </svg>
  )
}
