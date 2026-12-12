import { AnimatePresence, motion } from 'motion/react'
import { IsoArrow, IsoBlock, IsoGrid, IsoPad, IsoRing, shades, viewBoxFor, type Point3, type ShadeName } from '../../../iso'
import type { FnId, Plate, PlateState, Step } from './steps'

/*
 * Floor plan (world units), 11 × 9. Code on the back-left, the cache shelf on the back-right, the request
 * path on the front row.
 *
 *   GET handler   x 0.2..3.6,  y 0.2..1.8   route handler block
 *   functions     x 0.2..3.6,  y 2.4..6.0   getPrice (y 2.6), priceIn (y 3.9), cacheLife profile plate (y 5.2)
 *   cache shelf   x 4.2..10.8, y 0.2..6.0   four slots, slot i at y 0.45 + i·1.4:
 *                                           key block x 4.4 (w 3.6) · value plate x 8.2 (w 2.4)
 *   request       x 0.2..10.8, y 6.8..8.8   request block x 0.5 → clock x 4.4 → response block x 7.2
 */
const COLS = 11
const ROWS = 9

const SLOT: Record<Plate['id'], number> = { a: 0, b: 1, eur: 2, usd: 3 }
const slotY = (id: Plate['id']) => 0.45 + SLOT[id] * 1.4
const KEY = { x: 4.4, w: 3.6, d: 1.1, h: 0.35 }
const VAL = { x: 8.2, w: 2.4, d: 1.1, h: 0.2 }
const FN_Y: Record<FnId, number> = { getPrice: 2.6, priceIn: 3.9 }
const FN = { x: 0.4, w: 3, d: 1, h: 0.5 }
const REQ = { x: 0.5, y: 7.1, w: 3.2, d: 1.3 }
const RES = { x: 7.2, y: 7.1, w: 3.3, d: 1.3 }

const TONE: Record<PlateState, ShadeName> = { new: 'stack', fresh: 'macro', hit: 'micro', stale: 'neutral' }

function plateAnchor(id: Plate['id']): Point3 {
  return { x: VAL.x + VAL.w / 2, y: slotY(id) + VAL.d / 2, z: VAL.h }
}

export function Scene({ step, stepIndex }: { step: Step; stepIndex: number }) {
  const { plates, running, miss, req, handler, clock, life } = step
  const missY = miss ? slotY(miss) + VAL.d / 2 : 0
  const arrow =
    req && req.from === 'shelf'
      ? { from: plateAnchor(plates.find((pl) => pl.state === 'hit')!.id), to: { x: RES.x + RES.w / 2, y: RES.y, z: 0.7 }, color: shades.micro.top }
      : running && miss
        ? { from: { x: FN.x + FN.w, y: FN_Y[running] + FN.d / 2, z: FN.h }, to: plateAnchor(miss), color: shades.stack.top }
        : undefined

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2)}
      className="h-auto w-full"
      role="img"
      aria-label={`'use cache' shelf at ${clock}. ${plates.length} entries: ${plates
        .map((pl) => `${pl.key} = ${pl.value} (${pl.state})`)
        .join('; ')}.${running ? ` ${running} body running.` : ''}${req ? ` Request ${req.query} answered ${req.res} from ${req.from === 'shelf' ? 'the cache' : 'the body'}.` : ''}`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={0.2} y={0.2} w={3.4} d={1.6} tone="webapi" label="route.ts" active={handler} />
      <IsoPad x={0.2} y={2.4} w={3.4} d={3.6} tone="stack" label="'use cache' fns" active={!!running} />
      <IsoPad x={4.2} y={0.2} w={6.6} d={5.8} tone="macro" label="cache shelf" active={!!req} />
      <IsoPad x={0.2} y={6.8} w={10.6} d={2} tone="neutral" label="request" active={!!req} />

      <IsoBlock at={{ x: 0.4, y: 0.4, z: 0 }} w={3} d={1} h={0.6} tone={handler ? 'webapi' : 'neutral'} label="ƒ GET /price" active={handler} />

      {(['getPrice', 'priceIn'] as FnId[]).map((f) => (
        <IsoBlock
          key={`fn-${f}`}
          at={{ x: FN.x, y: FN_Y[f], z: 0 }}
          w={FN.w}
          d={FN.d}
          h={FN.h}
          tone={running === f ? 'stack' : 'neutral'}
          label={f === 'getPrice' ? 'getPrice(id)' : 'priceIn(cur)'}
          active={running === f}
        />
      ))}
      <IsoBlock
        at={{ x: FN.x, y: 5.2, z: 0 }}
        w={FN.w}
        d={0.6}
        h={0.12}
        tone={life ? 'stack' : 'neutral'}
        label="blink 30·2·60"
        labelOn="top"
        active={!!life}
      />

      {miss && <IsoRing key={`miss-${stepIndex}`} cx={VAL.x + VAL.w / 2} cy={missY} r={0.65} spinning tone="alert" />}

      <AnimatePresence>
        {plates.flatMap((pl) => [
          <IsoBlock
            key={`key-${pl.id}`}
            at={{ x: KEY.x, y: slotY(pl.id), z: 0 }}
            w={KEY.w}
            d={KEY.d}
            h={KEY.h}
            tone={TONE[pl.state]}
            label={pl.key}
            enterFrom={{ x: -3, y: 0, z: 1.5 }}
          />,
          <IsoBlock
            key={`val-${pl.id}-${pl.gen}`}
            at={{ x: VAL.x, y: slotY(pl.id), z: 0 }}
            w={VAL.w}
            d={VAL.d}
            h={VAL.h}
            tone={TONE[pl.state]}
            label={pl.value}
            labelOn="top"
            active={pl.state === 'hit' || pl.state === 'new'}
            enterFrom={{ x: -3, y: 0, z: 1.5 }}
            exitTo={{ x: 0, y: 0, z: 1.5 }}
          />,
        ])}
      </AnimatePresence>

      <IsoBlock at={{ x: 4.4, y: 7.3, z: 0 }} w={2.2} d={0.9} h={0.15} tone="neutral" label={clock} labelOn="top" />

      <AnimatePresence>
        {req && (
          <IsoBlock
            key={`req-${req.id}`}
            at={{ x: REQ.x, y: REQ.y, z: 0 }}
            w={REQ.w}
            d={REQ.d}
            h={0.6}
            tone="webapi"
            label={req.query}
            enterFrom={{ x: -2, y: 0, z: 1 }}
            exitTo={{ x: 2, y: 0, z: 1 }}
          />
        )}
        {req && (
          <motion.g key={`res-${req.id}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <IsoBlock at={{ x: RES.x, y: RES.y, z: 0 }} w={RES.w} d={RES.d} h={0.6} tone="micro" label={req.res} enterFrom={{ x: 0, y: -3, z: 1.5 }} />
          </motion.g>
        )}
      </AnimatePresence>

      <AnimatePresence>{arrow && <IsoArrow key={`arrow-${stepIndex}`} from={arrow.from} to={arrow.to} color={arrow.color} arc={1.5} />}</AnimatePresence>
    </svg>
  )
}
