import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, IsoRing, viewBoxFor, type ShadeName } from '../../../iso'
import type { Row, Step, Token } from './steps'

/*
 * Floor plan (world units), 12 × 9. Three pads step (+3.8, −2.6) so they read nearly level on screen: the request on
 * the left, the query as PostgreSQL parsed it in the middle, the database on the right.
 *
 *   request   x 0.3..3.5   y 5.4..8.4   the input (block) + how it is sent (plate)
 *   query     x 4.1..7.7   y 2.8..7.6   the WHERE clause, one plate per piece, back to front; the value (front)
 *   database  x 8.1..11.7  y 0.2..4.4   users rows, then the keys row
 */
const COLS = 12
const ROWS = 9
const REQ = { x: 0.3, y: 5.4 }
const QRY = { x: 4.1, y: 2.8 }
const DB = { x: 8.1, y: 0.2 }

const TOKEN: Record<Token['kind'], ShadeName> = { code: 'macro', data: 'micro', inject: 'webapi', dead: 'neutral' }
const ROW: Record<Row['state'], ShadeName> = { rest: 'neutral', ok: 'micro', leak: 'webapi' }

export function Scene({ step }: { step: Step }) {
  const { input, mode, where, value, users, keys } = step
  const rows = [...users, ...keys]
  const rowY = (i: number) => DB.y + 0.3 + i * 0.95 + (i >= users.length ? 0.5 : 0)
  const leaks = rows.map((r, i) => ({ r, i })).filter(({ r }) => r.state === 'leak')

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Input: ${input ?? 'none'}, ${mode === 'glued' ? 'glued into the SQL' : 'sent as a parameter'}. WHERE ${
        where.length ? where.map((t) => `${t.label} (${t.kind})`).join(' ') : 'not built yet'
      }${value ? `; $1 = ${value}` : ''}. Rows: ${rows.map((r) => `${r.label} ${r.state}`).join(', ')}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={REQ.x} y={REQ.y} w={3.2} d={3} tone="stack" label="request" active={!!input} />
      <IsoPad x={QRY.x} y={QRY.y} w={3.6} d={4.8} tone="macro" label="where …" active={where.length > 0} />
      <IsoPad x={DB.x} y={DB.y} w={3.6} d={4.2} tone="micro" label="database" active />

      {/* Back to front: the database (furthest back), the query, then the request. */}
      {rows.map((r, i) => (
        <IsoBlock
          key={r.id}
          at={{ x: DB.x + 0.2, y: rowY(i), z: 0 }}
          w={3.2}
          d={0.8}
          h={r.state === 'rest' ? 0.3 : 0.5}
          tone={ROW[r.state]}
          label={r.label}
          labelOn="top"
          active={r.state !== 'rest'}
        />
      ))}
      {leaks.map(({ r, i }) => (
        <IsoRing key={`ring-${r.id}`} cx={DB.x + 1.8} cy={rowY(i) + 0.4} r={1.4} spinning={false} tone="alert" />
      ))}

      <AnimatePresence>
        {where.map((t, i) => (
          <IsoBlock
            key={`${mode}-${i}-${t.label}`}
            at={{ x: QRY.x + 0.2, y: QRY.y + 0.3 + i * 0.85, z: 0 }}
            w={3.2}
            d={0.7}
            h={t.kind === 'dead' ? 0.1 : 0.25}
            tone={TOKEN[t.kind]}
            label={t.label}
            labelOn="top"
            active={t.kind === 'inject'}
            enterFrom={{ x: -3.8, y: 2.6, z: 0.6 }}
            exitTo={{ x: 0, y: 0, z: 1 }}
          />
        ))}
      </AnimatePresence>
      <AnimatePresence>
        {value && (
          <IsoBlock
            key={`value-${value}`}
            at={{ x: QRY.x + 0.2, y: QRY.y + 3.7, z: 0 }}
            w={3.2}
            d={0.8}
            h={0.45}
            tone="micro"
            label={value}
            labelOn="top"
            enterFrom={{ x: -3.8, y: 2.6, z: 0.6 }}
            exitTo={{ x: 0, y: 0, z: 1 }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {input && (
          <IsoBlock
            key={`in-${input}`}
            at={{ x: REQ.x + 0.2, y: REQ.y + 0.3, z: 0 }}
            w={2.8}
            d={1.2}
            h={0.6}
            tone="stack"
            label={input}
            labelOn="top"
            enterFrom={{ x: -2, y: 0, z: 1 }}
            exitTo={{ x: 0, y: 0, z: 1 }}
          />
        )}
      </AnimatePresence>
      <IsoBlock
        at={{ x: REQ.x + 0.2, y: REQ.y + 1.9, z: 0 }}
        w={2.8}
        d={0.8}
        h={0.2}
        tone={mode === 'glued' ? 'neutral' : 'micro'}
        label={mode === 'glued' ? 'glued into SQL' : 'sent as $1'}
        labelOn="top"
      />
    </svg>
  )
}
