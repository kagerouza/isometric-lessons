import { AnimatePresence } from 'motion/react'
import { IsoArrow, IsoBlock, IsoGrid, IsoPad, IsoRing, shades, viewBoxFor, type Point3, type ShadeName } from '../../../iso'
import type { RouteId, Step } from './steps'

/*
 * Floor plan (world units), 12 × 10. What the build reads and writes on the back rows, the request
 * path on the front row.
 *
 *   env pad          x 0.2..5.8,  y 0.2..2.8   NEXT_PUBLIC_ block (0.4, 0.5) · SECRET block (0.4, 1.6), w 5.2
 *   route table      x 6.2..11.8, y 0.2..4.6   five rows at x 6.4, y 0.45 + i·0.8, w 5.2
 *   .next/static     x 0.2..5.8,  y 3.6..6.2   chunk block (0.5, 3.9) w 5 · inlined value plate (0.5, 5.1)
 *   .next/server     x 6.2..11.8, y 5.4..7.8   index.html (6.4, 5.7) · Dash (9.1, 5.7) · server.js plate (6.4, 7.0)
 *   request row      x 0.2..11.8, y 8.4..9.8   request block (0.5, 8.6) w 5.5 · response block (6.4, 8.6) w 5.1
 */
const COLS = 12
const ROWS = 10

type Box = { x: number; y: number; w: number; d: number; h: number }

const PUBLIC: Box = { x: 0.4, y: 0.5, w: 5.2, d: 0.9, h: 0.4 }
const SECRET: Box = { x: 0.4, y: 1.6, w: 5.2, d: 0.9, h: 0.4 }
const CHUNK: Box = { x: 0.5, y: 3.9, w: 5, d: 1, h: 0.5 }
const VALUE: Box = { x: 0.5, y: 5.1, w: 5, d: 0.8, h: 0.15 }
const HTML: Box = { x: 6.4, y: 5.7, w: 2.5, d: 1.1, h: 0.5 }
const DASH: Box = { x: 9.1, y: 5.7, w: 2.5, d: 1.1, h: 0.7 }
const SERVER_JS: Box = { x: 6.4, y: 7.0, w: 5.2, d: 0.6, h: 0.15 }
const REQ_BLOCK: Box = { x: 0.5, y: 8.6, w: 5.5, d: 1, h: 0.45 }
const RES_BLOCK: Box = { x: 6.4, y: 8.6, w: 5.1, d: 1, h: 0.45 }

const ROUTES: { id: RouteId; label: string; tone: ShadeName }[] = [
  { id: 'home', label: '○ /', tone: 'macro' },
  { id: 'notFound', label: '○ /_not-found', tone: 'macro' },
  { id: 'dash', label: 'ƒ /dash', tone: 'webapi' },
  { id: 'a', label: '● /posts/a', tone: 'macro' },
  { id: 'b', label: '● /posts/b', tone: 'macro' },
]

const topOf = (b: Box): Point3 => ({ x: b.x + b.w / 2, y: b.y + b.d / 2, z: b.h })

const ARROWS: Record<NonNullable<Step['arrow']>, { from: Box; to: Box; color: string }> = {
  'public-chunk': { from: PUBLIC, to: VALUE, color: shades.micro.top },
  'secret-html': { from: SECRET, to: HTML, color: shades.stack.top },
  'req-html': { from: HTML, to: RES_BLOCK, color: shades.micro.top },
  'secret-dash': { from: SECRET, to: DASH, color: shades.webapi.top },
  'req-dash': { from: REQ_BLOCK, to: DASH, color: shades.webapi.top },
}

export function Scene({ step, stepIndex }: { step: Step; stepIndex: number }) {
  const { env, routes, focus, html, chunk, dash, req, arrow } = step
  const arrowSpec = arrow ? ARROWS[arrow] : undefined

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Environment holds the ${env} values. ${routes ? `Route table: ${ROUTES.map((r) => r.label).join(', ')}. ` : ''}${
        chunk === 'inlined' ? 'The client chunk contains https://build.example. ' : ''
      }${step.noSecret ? 'SECRET appears in no file under .next. ' : ''}${req ? `Request ${req.label}, response ${req.res}.` : ''}`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={0.2} y={0.2} w={5.6} d={2.6} tone="neutral" label={`env at ${env}`} active />
      <IsoPad x={6.2} y={0.2} w={5.6} d={4.4} tone="macro" label="route table" active={routes} />
      <IsoPad x={0.2} y={3.6} w={5.6} d={2.6} tone="micro" label=".next/static" active={chunk === 'inlined'} />
      <IsoPad x={6.2} y={5.4} w={5.6} d={2.4} tone="neutral" label=".next/server" active={html !== 'none'} />
      <IsoPad x={0.2} y={8.4} w={11.6} d={1.4} tone="webapi" label="request" active={!!req} />

      <IsoBlock key="env-public" at={PUBLIC} w={PUBLIC.w} d={PUBLIC.d} h={PUBLIC.h} tone="micro" label={`NEXT_PUBLIC_…=${env}`} />
      <IsoBlock key="env-secret" at={SECRET} w={SECRET.w} d={SECRET.d} h={SECRET.h} tone="webapi" label={`SECRET=${env}`} />

      <AnimatePresence>
        {routes &&
          ROUTES.map((r, i) => (
            <IsoBlock
              key={`route-${r.id}`}
              at={{ x: 6.4, y: 0.45 + i * 0.8, z: 0 }}
              w={5.2}
              d={0.65}
              h={0.15}
              tone={r.tone}
              label={r.label}
              labelOn="top"
              active={!!focus?.includes(r.id)}
              enterFrom={{ x: 0, y: 0, z: 1.5 }}
            />
          ))}
      </AnimatePresence>

      {step.noSecret && <IsoRing cx={3} cy={4.9} r={1.9} spinning tone="alert" label="no SECRET" />}

      <AnimatePresence>
        {chunk !== 'none' && (
          <IsoBlock key="static-chunk" at={CHUNK} w={CHUNK.w} d={CHUNK.d} h={CHUNK.h} tone="micro" label="chunks/<hash>.js" />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {chunk === 'inlined' && (
          <IsoBlock
            key="static-value"
            at={VALUE}
            w={VALUE.w}
            d={VALUE.d}
            h={VALUE.h}
            tone="micro"
            label="https://build.example"
            labelOn="top"
            active={arrow === 'public-chunk'}
            enterFrom={{ x: 0, y: -3, z: 1.5 }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {html !== 'none' && (
          <IsoBlock
            key="server-html"
            at={HTML}
            w={HTML.w}
            d={HTML.d}
            h={HTML.h}
            tone={html === 'hit' ? 'micro' : 'macro'}
            label="index.html"
            active={html === 'hit'}
            enterFrom={{ x: 0, y: -2, z: 1.5 }}
          />
        )}
      </AnimatePresence>
      <IsoBlock
        key="server-dash"
        at={DASH}
        w={DASH.w}
        d={DASH.d}
        h={DASH.h}
        tone={dash === 'run' ? 'stack' : 'neutral'}
        label="Dash"
        active={dash === 'run'}
      />
      <AnimatePresence>
        {step.standalone && (
          <IsoBlock
            key="server-standalone"
            at={SERVER_JS}
            w={SERVER_JS.w}
            d={SERVER_JS.d}
            h={SERVER_JS.h}
            tone="neutral"
            label="standalone/…/server.js"
            labelOn="top"
            enterFrom={{ x: 0, y: 0, z: 1.5 }}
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
      {req && !req.ok && <IsoRing cx={RES_BLOCK.x + RES_BLOCK.w / 2} cy={RES_BLOCK.y + RES_BLOCK.d / 2} r={1.2} spinning tone="alert" />}

      <AnimatePresence>
        {arrowSpec && (
          <IsoArrow key={`arrow-${stepIndex}`} from={topOf(arrowSpec.from)} to={topOf(arrowSpec.to)} color={arrowSpec.color} arc={2} />
        )}
      </AnimatePresence>
    </svg>
  )
}
