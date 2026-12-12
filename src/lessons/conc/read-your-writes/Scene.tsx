import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, IsoRing, viewBoxFor, type ShadeName } from '../../../iso'
import type { Copy, Db, Step } from './steps'

/*
 * Floor plan (world units), 12 × 9. Three pads step (+3.8, −2.6) so they read nearly level on screen: the app on the
 * left, the primary in the middle, the replica on the right (the PostgreSQL course's session layout).
 *
 *   app      x 0.3..3.5   y 5.2..8.2   its token (block) + what it last saw (plate)
 *   primary  x 4.1..7.3   y 2.6..6.2   the row (block), its log position (plate), the statement arriving (front)
 *   replica  x 7.9..11.1  y 0.0..3.6   the same
 */
const COLS = 12
const ROWS = 9
const PAD = {
  app: { x: 0.3, y: 5.2 },
  primary: { x: 4.1, y: 2.6 },
  replica: { x: 7.9, y: 0 },
}

const APP_TONE: Record<Step['app']['state'], ShadeName> = {
  idle: 'neutral',
  saved: 'macro',
  stale: 'webapi',
  checking: 'stack',
  fresh: 'micro',
}

export function Scene({ step }: { step: Step }) {
  const { primary, replica, app, stmt, answered } = step
  const behind = replica.lsn < primary.lsn
  const a = PAD.app

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Primary: ${primary.name}, lsn ${primary.lsn}. Replica: ${replica.name}, lsn ${replica.lsn}${
        behind ? ' (behind)' : ''
      }. App: ${app.label}${app.token ? `, token ${app.token}` : ''}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={a.x} y={a.y} w={3.2} d={3} tone="macro" label="app" active={app.state !== 'idle'} />
      <IsoPad x={PAD.primary.x} y={PAD.primary.y} w={3.2} d={3.6} tone="micro" label="primary" active />
      <IsoPad
        x={PAD.replica.x}
        y={PAD.replica.y}
        w={3.2}
        d={3.6}
        tone={behind ? 'neutral' : 'micro'}
        label="replica"
        active
      />

      {/* Back to front: replica, primary, then the app's plates furthest forward. */}
      <DbStack db="replica" copy={replica} stale={behind} answered={answered === 'replica'} stmt={stmt} />
      <DbStack db="primary" copy={primary} answered={answered === 'primary'} stmt={stmt} />

      <AnimatePresence>
        {app.token !== undefined && (
          <IsoBlock
            key="token"
            at={{ x: a.x + 0.4, y: a.y + 0.3, z: 0 }}
            w={2.4}
            d={1.2}
            h={0.6}
            tone="macro"
            label={`token ${app.token}`}
            enterFrom={{ x: 3.8, y: -2.6, z: 1 }}
            exitTo={{ x: 0, y: 0, z: 1 }}
          />
        )}
      </AnimatePresence>
      <IsoBlock
        at={{ x: a.x + 0.2, y: a.y + 1.9, z: 0 }}
        w={2.8}
        d={0.8}
        h={0.2}
        tone={APP_TONE[app.state]}
        label={app.label}
        labelOn="top"
        active={app.state === 'stale' || app.state === 'checking'}
      />
      {app.state === 'stale' && <IsoRing cx={a.x + 1.6} cy={a.y + 1.5} r={1.5} spinning={false} tone="alert" />}
    </svg>
  )
}

/** A database pad's contents: the row, its log position, and the statement arriving this step. */
function DbStack({
  db,
  copy,
  stale,
  answered,
  stmt,
}: {
  db: Db
  copy: Copy
  stale?: boolean
  answered: boolean
  stmt: Step['stmt']
}) {
  const p = PAD[db]
  const from = stmt ? PAD[stmt.from] : p
  return (
    <g>
      <IsoBlock
        at={{ x: p.x + 0.4, y: p.y + 0.3, z: 0 }}
        w={2.4}
        d={1.2}
        h={0.6}
        tone={answered ? 'stack' : stale ? 'neutral' : 'micro'}
        label={copy.name}
        active={answered}
      />
      <IsoBlock
        at={{ x: p.x + 0.2, y: p.y + 1.8, z: 0 }}
        w={2.8}
        d={0.7}
        h={0.2}
        tone={stale ? 'webapi' : 'macro'}
        label={`lsn ${copy.lsn}`}
        labelOn="top"
      />
      <AnimatePresence>
        {stmt?.to === db && (
          <IsoBlock
            key={stmt.id}
            at={{ x: p.x + 0.2, y: p.y + 2.7, z: 0 }}
            w={2.8}
            d={0.7}
            h={0.2}
            tone="stack"
            label={stmt.label}
            labelOn="top"
            enterFrom={{ x: from.x - p.x, y: from.y - p.y, z: 0.6 }}
            exitTo={{ x: 0, y: -1, z: 0.6 }}
          />
        )}
      </AnimatePresence>
    </g>
  )
}
