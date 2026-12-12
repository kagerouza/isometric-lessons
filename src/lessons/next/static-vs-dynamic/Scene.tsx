import { AnimatePresence } from 'motion/react'
import { IsoArrow, IsoBlock, IsoGrid, IsoPad, shades, viewBoxFor, type ShadeName } from '../../../iso'
import type { RouteId, RouteState, Step } from './steps'

/*
 * Floor plan (world units), 12 × 9. Build on the back row, request path on the front row.
 *
 *   next build    x 0.2..11.8, y 0.2..2.2   four route blocks, x 0.5 + 2.85 i, y 0.5 (w 2.5)
 *   prerendered   x 0.2..5.6,  y 3.2..4.8   the shelf: one plate for / (index.html)
 *   per request   x 6.4..11.8, y 3.2..4.8   the render running for this request
 *   request       x 0.2..11.8, y 5.8..8.0   request block (x 0.5) → response block (x 6.7), y 6.2
 */
const COLS = 12
const ROWS = 9

const ORDER: RouteId[] = ['home', 'cart', 'search', 'now']
const PATH: Record<RouteId, string> = { home: '/', cart: '/cart', search: '/search', now: '/now' }
const SYMBOL: Record<RouteState, string> = { idle: '', building: '', static: '○ ', dynamic: 'ƒ ' }
const TONE: Record<RouteState, ShadeName> = { idle: 'neutral', building: 'stack', static: 'macro', dynamic: 'webapi' }

const SHELF = { x: 0.5, y: 3.45, w: 4.8, d: 1.2 }
const RENDER = { x: 6.7, y: 3.45, w: 4.8, d: 1.2 }
const REQ = { x: 0.5, y: 6.2, w: 3.6, d: 1.3 }
const RES = { x: 6.7, y: 6.2, w: 4.8, d: 1.3 }

export function Scene({ step }: { step: Step }) {
  const { phase, routes, shelf, render, req } = step
  const from = req?.from === 'shelf' ? SHELF : RENDER
  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2)}
      className="h-auto w-full"
      role="img"
      aria-label={`${phase === 'build' ? 'Build' : 'Serving'}. Routes: ${ORDER.map((r) => `${PATH[r]} ${routes[r]}`).join(', ')}.${
        shelf !== 'none' ? ' / is prerendered on the shelf.' : ''
      }${req ? ` Request ${req.label}, response ${req.res} from ${req.from === 'shelf' ? 'the prerendered file' : 'a render now'}.` : ''}`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={0.2} y={0.2} w={11.6} d={2} tone="neutral" label="next build" active={phase === 'build'} />
      <IsoPad x={0.2} y={3.2} w={5.4} d={1.6} tone="macro" label="prerendered" active={shelf === 'hit'} />
      <IsoPad x={6.4} y={3.2} w={5.4} d={1.6} tone="webapi" label="per request" active={!!render} />
      <IsoPad x={0.2} y={5.8} w={11.6} d={2.2} tone="neutral" label="request" active={phase === 'request'} />

      {ORDER.map((r, i) => (
        <IsoBlock
          key={`route-${r}`}
          at={{ x: 0.5 + 2.85 * i, y: 0.5, z: 0 }}
          w={2.5}
          d={1.3}
          h={0.7}
          tone={TONE[routes[r]]}
          label={SYMBOL[routes[r]] + PATH[r]}
          active={routes[r] === 'building'}
        />
      ))}

      <AnimatePresence>
        {shelf !== 'none' && (
          <IsoBlock
            key="shelf-home"
            at={{ x: SHELF.x, y: SHELF.y, z: 0 }}
            w={SHELF.w}
            d={SHELF.d}
            h={0.25}
            tone="macro"
            label="/ · index.html"
            labelOn="top"
            active={shelf === 'hit'}
            enterFrom={{ x: 0, y: -2.8, z: 1 }}
          />
        )}
        {render && (
          <IsoBlock
            key={`render-${render}`}
            at={{ x: RENDER.x, y: RENDER.y, z: 0 }}
            w={RENDER.w}
            d={RENDER.d}
            h={0.7}
            tone="stack"
            label={render}
            active
            enterFrom={{ x: 0, y: -2, z: 1.5 }}
            exitTo={{ x: 0, y: 0, z: 1.5 }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {req && (
          <IsoBlock
            key={`req-${req.id}`}
            at={{ x: REQ.x, y: REQ.y, z: 0 }}
            w={REQ.w}
            d={REQ.d}
            h={0.4}
            tone="webapi"
            label={req.label}
            enterFrom={{ x: -2, y: 1, z: 1 }}
            exitTo={{ x: -2, y: 1, z: 1 }}
          />
        )}
        {req && (
          <IsoBlock
            key={`res-${req.id}`}
            at={{ x: RES.x, y: RES.y, z: 0 }}
            w={RES.w}
            d={RES.d}
            h={0.4}
            tone="micro"
            label={req.res}
            enterFrom={{ x: from.x - RES.x, y: from.y - RES.y, z: 1 }}
            exitTo={{ x: 2, y: 0, z: 1 }}
          />
        )}
        {req && (
          <IsoArrow
            key={`arrow-${req.id}`}
            from={{ x: from.x + from.w / 2, y: from.y + from.d, z: 0.3 }}
            to={{ x: RES.x + RES.w / 2, y: RES.y, z: 0.5 }}
            color={req.from === 'shelf' ? shades.macro.top : shades.stack.top}
            arc={1}
          />
        )}
      </AnimatePresence>
    </svg>
  )
}
