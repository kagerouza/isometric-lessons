import { AnimatePresence } from 'motion/react'
import { IsoArrow, IsoBlock, IsoGrid, IsoPad, IsoRing, shades, viewBoxFor, type Point3, type ShadeName } from '../../../iso'
import type { HandlerId, HandlerState, Step } from './steps'

/*
 * Floor plan (world units), 12 × 8. Build on the back row, the request path on the front row.
 *
 *   next build pad    x 0.2..11.8, y 0.2..2.4   one route.ts block per handler, x 0.5 + i·2.85, y 0.6, w 2.5
 *   static output     x 0.2..11.8, y 3.0..4.6   stamp's saved body, under the stamp block (x 3.35, y 3.3)
 *   request row       x 0.2..11.8, y 5.4..7.6   request block (0.5, 5.8) w 5.5 · response block (6.4, 5.8) w 5.1
 */
const COLS = 12
const ROWS = 8

const IDS: HandlerId[] = ['time', 'stamp', 'hello', 'echo']
const H = { y: 0.6, w: 2.5, d: 1.2, h: 0.6 }
const hx = (id: HandlerId) => 0.5 + IDS.indexOf(id) * 2.85
const BODY = { x: hx('stamp'), y: 3.3, w: 2.5, d: 1, h: 0.2 }
const REQ_BLOCK = { x: 0.5, y: 5.8, w: 5.5, d: 1.2, h: 0.5 }
const RES_BLOCK = { x: 6.4, y: 5.8, w: 5.1, d: 1.2, h: 0.5 }

const tone: Record<HandlerState, ShadeName> = { idle: 'neutral', static: 'macro', dynamic: 'webapi', run: 'stack' }
const mark: Record<HandlerState, string> = { idle: '', static: '○ ', dynamic: 'ƒ ', run: 'ƒ ' }

const topOf = (b: { x: number; y: number; w: number; d: number; h: number }): Point3 => ({
  x: b.x + b.w / 2,
  y: b.y + b.d / 2,
  z: b.h,
})
const anchor = (k: HandlerId | 'body' | 'req' | 'res'): Point3 =>
  k === 'body' ? topOf(BODY) : k === 'req' ? topOf(REQ_BLOCK) : k === 'res' ? topOf(RES_BLOCK) : topOf({ x: hx(k), ...H })

export function Scene({ step, stepIndex }: { step: Step; stepIndex: number }) {
  const { handlers, body, req, arrow, focus } = step

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Route handlers: ${IDS.map((id) => `${id} ${handlers[id]}`).join(', ')}. Stamp body ${body}. ${
        req ? `Request ${req.label}, response ${req.res}.` : 'No request.'
      }`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={0.2} y={0.2} w={11.6} d={2.2} tone="neutral" label="next build" active={!req} />
      <IsoPad x={0.2} y={3.0} w={11.6} d={1.6} tone="macro" label="static output" active={body === 'hit'} />
      <IsoPad x={0.2} y={5.4} w={11.6} d={2.2} tone="webapi" label="request" active={!!req} />

      {IDS.map((id) => (
        <IsoBlock
          key={`build-${id}`}
          at={{ x: hx(id), y: H.y, z: 0 }}
          w={H.w}
          d={H.d}
          h={H.h}
          tone={tone[handlers[id]]}
          label={`${mark[handlers[id]]}${id}`}
          active={handlers[id] === 'run' || !!focus?.includes(id)}
        />
      ))}

      <AnimatePresence>
        {body !== 'none' && (
          <IsoBlock
            key="static-stamp-body"
            at={BODY}
            w={BODY.w}
            d={BODY.d}
            h={BODY.h}
            tone={body === 'hit' ? 'micro' : 'macro'}
            label="stamp body"
            labelOn="top"
            active={body === 'hit'}
            enterFrom={{ x: 0, y: -2.5, z: 1 }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {req && (
          <IsoBlock
            key={`req-${req.label}`}
            at={REQ_BLOCK}
            w={REQ_BLOCK.w}
            d={REQ_BLOCK.d}
            h={REQ_BLOCK.h}
            tone="webapi"
            label={req.label}
            enterFrom={{ x: -2, y: 0, z: 1 }}
          />
        )}
        {req && (
          <IsoBlock
            key={`res-${stepIndex}`}
            at={RES_BLOCK}
            w={RES_BLOCK.w}
            d={RES_BLOCK.d}
            h={RES_BLOCK.h}
            tone={req.ok ? 'micro' : 'neutral'}
            label={req.res}
            enterFrom={{ x: 0, y: 0, z: 1.5 }}
          />
        )}
      </AnimatePresence>
      {req && !req.ok && (
        <IsoRing cx={RES_BLOCK.x + RES_BLOCK.w / 2} cy={RES_BLOCK.y + RES_BLOCK.d / 2} r={1.4} spinning tone="alert" />
      )}

      <AnimatePresence>
        {arrow && (
          <IsoArrow
            key={`arrow-${stepIndex}`}
            from={anchor(arrow.from)}
            to={anchor(arrow.to)}
            color={arrow.to === 'res' ? shades.micro.top : arrow.from === 'req' ? shades.webapi.top : shades.stack.top}
            arc={arrow.from === 'req' ? 2.5 : 1.5}
          />
        )}
      </AnimatePresence>
    </svg>
  )
}
