import { AnimatePresence } from 'motion/react'
import { IsoArrow, IsoBlock, IsoGrid, IsoLink, IsoPad, shades, viewBoxFor, type Point3, type ShadeName } from '../../../iso'
import type { ArrowEnd, CacheState, RouteId, Step } from './steps'

/*
 * Floor plan (world units, 1 = one tile). COLS 11 × ROWS 11.
 *
 *   server (back row)      pad x 0..11, y 0..1.8; one block per route at x 0.4 / 4.0 / 7.6, y 0.3 (3 × 1.2)
 *   router cache (shelf)   pad x 0..11, y 3.2..5.0; one plate per route under its server block, y 3.5
 *   browser (front)        pad x 0..7.6, y 6..10.6; the shop layout at (0.4, 6.6), then its two children on
 *                          the anti-diagonal one level forward: Counter centre (2.6, 9.6), page centre (5.4, 6.8)
 */
const COLS = 11
const ROWS = 11

const ROUTES: RouteId[] = ['a', 'b', 'live']
const COL_X: Record<RouteId, number> = { a: 0.4, b: 4.0, live: 7.6 }
const SRV_LABEL: Record<RouteId, string> = { a: '○ /shop/a', b: '○ /shop/b', live: 'ƒ /shop/live' }

const SERVER_PAD = { x: 0, y: 0, w: 11, d: 1.8 }
const SRV = { y: 0.3, w: 3, d: 1.2, h: 0.7 }
const CACHE_PAD = { x: 0, y: 3.2, w: 11, d: 1.8 }
const PLATE = { y: 3.5, w: 3, d: 1.2, h: 0.2 }
const BROWSER_PAD = { x: 0, y: 6, w: 7.6, d: 4.6 }

const LAYOUT = { x: 0.4, y: 6.6, w: 3.2, d: 1.2, h: 0.6 }
const COUNTER = { x: 1.1, y: 9.0, w: 3, d: 1.2, h: 0.6 }
const PAGE = { x: 3.8, y: 6.2, w: 3.2, d: 1.2, h: 0.6 }

const cacheTone: Record<CacheState, ShadeName> = { tree: 'neutral', full: 'macro', fresh: 'micro' }
const centre = (b: { x: number; y: number; w: number; d: number }, z = 0): Point3 => ({ x: b.x + b.w / 2, y: b.y + b.d / 2, z })

function anchor(end: ArrowEnd): Point3 {
  if (end === 'page') return centre(PAGE, PAGE.h)
  const [zone, id] = end.split('-') as ['srv' | 'cache', RouteId]
  return zone === 'srv'
    ? { x: COL_X[id] + SRV.w / 2, y: SRV.y + SRV.d / 2, z: SRV.h }
    : { x: COL_X[id] + PLATE.w / 2, y: PLATE.y + PLATE.d / 2, z: PLATE.h }
}

export function Scene({ step, stepIndex }: { step: Step; stepIndex: number }) {
  const { screen } = step
  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Server routes: /shop/a and /shop/b static, /shop/live dynamic${step.rendering ? `, rendering /shop/${step.rendering}` : ''}. Router cache: ${
        ROUTES.filter((id) => step.cache[id]).map((id) => step.cache[id]!.label).join(', ') || 'empty'
      }. Browser: ${screen ? `${screen.label}, Counter ${screen.counter}` : 'nothing loaded'}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />

      <IsoPad {...SERVER_PAD} tone="neutral" label="server" active={!!step.rendering} />
      <IsoPad {...CACHE_PAD} tone="macro" label="router cache" active={step.arrows.some((a) => a.to.startsWith('cache') || a.from.startsWith('cache'))} />
      <IsoPad {...BROWSER_PAD} tone="micro" label="browser" active={!!screen} />

      {ROUTES.map((id) => (
        <IsoBlock
          key={`srv-${id}`}
          at={{ x: COL_X[id], y: SRV.y, z: 0 }}
          w={SRV.w}
          d={SRV.d}
          h={SRV.h}
          tone={step.rendering === id ? 'stack' : id === 'live' ? 'webapi' : 'macro'}
          label={SRV_LABEL[id]}
          active={step.rendering === id}
        />
      ))}

      <AnimatePresence>
        {ROUTES.filter((id) => step.cache[id]).map((id) => {
          const e = step.cache[id]!
          return (
            <IsoBlock
              key={`cache-${id}-${e.v}`}
              at={{ x: COL_X[id], y: PLATE.y, z: 0 }}
              w={PLATE.w}
              d={PLATE.d}
              h={PLATE.h}
              tone={cacheTone[e.state]}
              label={e.label}
              labelOn="top"
              active={step.arrows.some((a) => a.to === `cache-${id}` || a.from === `cache-${id}`)}
              enterFrom={{ x: 0, y: -2, z: 1.5 }}
              exitTo={{ x: 0, y: 0, z: -0.5 }}
            />
          )
        })}
      </AnimatePresence>

      {/* The browser's tree: layout, then Counter and the page segment one level forward. */}
      <AnimatePresence>
        {screen && (
          <IsoLink key="edge-counter" from={centre(LAYOUT)} to={centre(COUNTER)} color={shades.neutral.edge} />
        )}
        {screen && <IsoLink key="edge-page" from={centre(LAYOUT)} to={centre(PAGE)} color={shades.neutral.edge} />}
      </AnimatePresence>

      <AnimatePresence>
        {screen && (
          <IsoBlock key="layout" at={{ x: LAYOUT.x, y: LAYOUT.y, z: 0 }} {...LAYOUT} tone="micro" label="shop/layout" />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {screen && (
          <IsoBlock
            key={`page-${screen.label}`}
            at={{ x: PAGE.x, y: PAGE.y, z: 0 }}
            {...PAGE}
            tone={step.focus === 'page' ? 'stack' : 'micro'}
            label={screen.label}
            active={step.focus === 'page'}
            enterFrom={{ x: 0, y: -2, z: 1.5 }}
            exitTo={{ x: 0, y: 2, z: 0.5 }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {screen && (
          <IsoBlock
            key={`counter-${screen.mount}`}
            at={{ x: COUNTER.x, y: COUNTER.y, z: 0 }}
            {...COUNTER}
            tone={step.focus === 'counter' ? 'stack' : 'micro'}
            label={`Counter ${screen.counter}`}
            active={step.focus === 'counter'}
            exitTo={{ x: 0, y: 0, z: -1 }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {step.arrows.map((a, i) => (
          <IsoArrow
            key={`arrow-${stepIndex}-${i}`}
            from={anchor(a.from)}
            to={anchor(a.to)}
            color={a.kind === 'net' ? shades.webapi.top : shades.macro.top}
            arc={1.2}
          />
        ))}
      </AnimatePresence>
    </svg>
  )
}
