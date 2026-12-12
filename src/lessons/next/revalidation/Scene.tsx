import { AnimatePresence, motion } from 'motion/react'
import { IsoArrow, IsoBlock, IsoGrid, IsoPad, IsoRing, shades, viewBoxFor, type Point3, type ShadeName } from '../../../iso'
import type { Entry, EntryState, Step } from './steps'

/*
 * Floor plan (world units), 11 × 9. Writers and the data on the left, the cache shelf on the right, the
 * request path on the front row.
 *
 *   callers      x 0.2..3.6,  y 0.2..3.2   build block (y 0.4) · POST /write (y 1.3) · addPost action (y 2.2)
 *   data         x 0.2..3.6,  y 3.8..5.6   db block (y 4.0) · tag-state plate (y 5.0)
 *   cache shelf  x 4.2..10.8, y 0.2..5.6   page "/" row (y 0.6) and getPosts() row (y 3.0):
 *                                          key block x 4.4 (w 3.4) · value plate x 8.0 (w 2.6)
 *   requests     x 0.2..10.8, y 6.4..8.6   request block x 0.5 → response block x 6.8
 */
const COLS = 11
const ROWS = 9

const ROW = { page: 0.6, fn: 3.0 }
const KEY = { x: 4.4, w: 3.4, d: 1.4, h: 0.4 }
const VAL = { x: 8.0, w: 2.6, d: 1.4, h: 0.22 }
const CALLER = { x: 0.4, w: 3, d: 0.75, h: 0.4 }
const CALLER_Y = { build: 0.4, write: 1.3, action: 2.2 }
const REQ = { x: 0.5, y: 6.7, w: 3.6, d: 1.3 }
const RES = { x: 6.8, y: 6.7, w: 3.7, d: 1.3 }

const TONE: Record<EntryState, ShadeName> = { new: 'stack', regen: 'stack', fresh: 'macro', hit: 'micro', stale: 'neutral', gone: 'neutral' }

const valAnchor = (row: keyof typeof ROW): Point3 => ({ x: VAL.x + VAL.w / 2, y: ROW[row] + VAL.d / 2, z: VAL.h })

function ShelfRow({ row, keyLabel, entry, valLabel }: { row: keyof typeof ROW; keyLabel: string; entry: Entry; valLabel: string }) {
  const y = ROW[row]
  return (
    <>
      {entry.state === 'gone' && <IsoRing cx={VAL.x + VAL.w / 2} cy={y + VAL.d / 2} r={0.8} spinning tone="alert" label="expired" />}
      <IsoBlock at={{ x: KEY.x, y, z: 0 }} w={KEY.w} d={KEY.d} h={KEY.h} tone={TONE[entry.state]} label={keyLabel} />
      <AnimatePresence>
        {entry.state !== 'gone' && (
          <IsoBlock
            key={`${row}-v${entry.v}`}
            at={{ x: VAL.x, y, z: 0 }}
            w={VAL.w}
            d={VAL.d}
            h={VAL.h}
            tone={TONE[entry.state]}
            label={valLabel}
            labelOn="top"
            active={entry.state === 'hit' || entry.state === 'new' || entry.state === 'regen'}
            enterFrom={{ x: -3, y: 0, z: 1.5 }}
            exitTo={{ x: 0, y: 0, z: 1.5 }}
          />
        )}
      </AnimatePresence>
    </>
  )
}

export function Scene({ step, stepIndex }: { step: Step; stepIndex: number }) {
  const { caller, running, db, page, fn, tag, req } = step
  const resTone: ShadeName = req?.who === 'webhook' ? 'webapi' : 'micro'
  let arrow: { from: Point3; to: Point3; color: string } | undefined
  if (req && req.who !== 'webhook' && page.state === 'hit') {
    arrow = { from: valAnchor('page'), to: { x: RES.x + RES.w / 2, y: RES.y, z: 0.7 }, color: shades.micro.top }
  } else if (fn.state === 'hit') {
    arrow = { from: valAnchor('fn'), to: valAnchor('page'), color: shades.micro.top }
  } else if (caller && caller !== 'build' && (page.state === 'stale' || page.state === 'gone')) {
    arrow = { from: { x: CALLER.x + CALLER.w, y: CALLER_Y[caller] + CALLER.d / 2, z: CALLER.h }, to: { x: KEY.x, y: ROW.fn + KEY.d / 2, z: KEY.h }, color: shades.webapi.top }
  }

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Revalidation. db v${db}. Page / entry: ${page.state}, posts v${page.v}. getPosts entry: ${fn.state}, posts v${fn.v}.${
        tag ? ` Tag state ${tag}.` : ''
      }${req ? ` ${req.label} answered ${req.res}.` : ''}`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={0.2} y={0.2} w={3.4} d={3} tone="webapi" label="callers" active={!!caller} />
      <IsoPad x={0.2} y={3.8} w={3.4} d={1.8} tone="neutral" label="data" active={!!tag} />
      <IsoPad x={4.2} y={0.2} w={6.6} d={5.4} tone="macro" label="cache shelf" active={!!req} />
      <IsoPad x={0.2} y={6.4} w={10.6} d={2.2} tone="neutral" label="requests" active={!!req} />

      {(['build', 'write', 'action'] as const).map((c) => (
        <IsoBlock
          key={`caller-${c}`}
          at={{ x: CALLER.x, y: CALLER_Y[c], z: 0 }}
          w={CALLER.w}
          d={CALLER.d}
          h={CALLER.h}
          tone={caller === c ? (c === 'write' ? 'webapi' : 'stack') : 'neutral'}
          label={c === 'build' ? 'next build' : c === 'write' ? 'POST /write' : 'addPost()'}
          active={caller === c}
        />
      ))}

      <IsoBlock at={{ x: 0.4, y: 4.0, z: 0 }} w={3} d={0.75} h={0.4} tone={caller === 'write' || caller === 'action' ? 'stack' : 'neutral'} label={`db v${db}`} />
      <AnimatePresence>
        {tag && (
          <motion.g key={`tag-${tag}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <IsoBlock at={{ x: 0.4, y: 5.0, z: 0 }} w={3} d={0.5} h={0.1} tone="webapi" label={tag} labelOn="top" />
          </motion.g>
        )}
      </AnimatePresence>

      <ShelfRow row="page" keyLabel="page / #posts" entry={page} valLabel={`posts v${page.v}`} />
      <ShelfRow row="fn" keyLabel={running ? 'getPosts runs' : 'getPosts #posts'} entry={fn} valLabel={`posts v${fn.v}`} />

      <AnimatePresence>
        {req && (
          <IsoBlock
            key={`req-${req.id}`}
            at={{ x: REQ.x, y: REQ.y, z: 0 }}
            w={REQ.w}
            d={REQ.d}
            h={0.6}
            tone="webapi"
            label={req.label}
            enterFrom={{ x: -2, y: 0, z: 1 }}
            exitTo={{ x: 2, y: 0, z: 1 }}
          />
        )}
        {req && (
          <motion.g key={`res-${req.id}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <IsoBlock at={{ x: RES.x, y: RES.y, z: 0 }} w={RES.w} d={RES.d} h={0.6} tone={resTone} label={req.res} enterFrom={{ x: 0, y: -3, z: 1.5 }} />
          </motion.g>
        )}
      </AnimatePresence>

      <AnimatePresence>{arrow && <IsoArrow key={`arrow-${stepIndex}`} from={arrow.from} to={arrow.to} color={arrow.color} arc={1.5} />}</AnimatePresence>
    </svg>
  )
}
