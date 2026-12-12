import { AnimatePresence } from 'motion/react'
import { IsoArrow, IsoBlock, IsoGrid, IsoPad, IsoRing, shades, viewBoxFor, type ShadeName } from '../../../iso'
import type { BuildState, ReqState, Step } from './steps'

/*
 * Floor plan (world units), 12 × 10. Build on the back row, shelves in the middle, the request in front.
 *
 *   next build    x 0.2..11.8, y 0.2..2.2   Product (x 0.5) · Price (x 4.4) · Cart (x 8.0)
 *   use cache     x 0.2..5.6,  y 3.0..4.6   shelf plate: Price's cached output
 *   prerendered   x 6.2..11.8, y 3.0..4.6   shelf plate: product.html, the shell
 *   per request   x 0.2..5.6,  y 5.8..9.0   the resumed render: Product (y 6.1) · Cart (y 7.6)
 *   browser       x 6.2..11.8, y 5.8..9.0   page rows at x 6.5 (w 5): y 6.1 / 6.8 / 7.5
 */
const COLS = 12
const ROWS = 10

const BUILD_TONE: Record<BuildState, ShadeName> = {
  idle: 'neutral',
  render: 'stack',
  cached: 'macro',
  static: 'macro',
  hole: 'webapi',
}
const REQ_TONE: Record<ReqState, ShadeName> = { render: 'stack', wait: 'webapi', done: 'micro' }
const BUILD_BLOCKS = [
  { id: 'product', x: 0.5, w: 3.2, label: 'Product' },
  { id: 'price', x: 4.4, w: 3.0, label: "Price 'cache'" },
  { id: 'cart', x: 8.0, w: 3.4, label: 'Cart (hole)' },
] as const

const ROW = { x: 6.5, w: 5, d: 0.55, h: 0.15 }

export function Scene({ step }: { step: Step }) {
  const { build, cache, shell, req, slot, error } = step
  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Build: Product ${build.product}, Price ${build.price}, Cart ${build.cart}${error ? ', build failed' : ''}. Cache entry for Price: ${cache}. Shell: ${shell}.${
        req ? ` Request render: Product ${req.product}${req.cart ? `, Cart ${req.cart}` : ''}.` : ''
      }${slot ? ` Browser cart slot: ${slot}.` : ''}`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={0.2} y={0.2} w={11.6} d={2} tone="neutral" label="next build" active={!req} />
      <IsoPad x={0.2} y={3} w={5.4} d={1.6} tone="macro" label="use cache" active={cache === 'hit'} />
      <IsoPad x={6.2} y={3} w={5.6} d={1.6} tone="macro" label="prerendered" active={shell === 'hit'} />
      <IsoPad x={0.2} y={5.8} w={5.4} d={3.2} tone="webapi" label="per request" active={!!req && req.product !== 'done'} />
      <IsoPad x={6.2} y={5.8} w={5.6} d={3.2} tone="micro" label="browser" active={!!slot} />

      {error && <IsoRing cx={9.7} cy={1.25} r={1.4} spinning tone="alert" label="build error" />}

      {BUILD_BLOCKS.map((b) => (
        <IsoBlock
          key={`build-${b.id}`}
          at={{ x: b.x, y: 0.6, z: 0 }}
          w={b.w}
          d={1.3}
          h={0.7}
          tone={BUILD_TONE[build[b.id]]}
          label={b.label}
          active={build[b.id] === 'render'}
        />
      ))}

      <AnimatePresence>
        {cache !== 'none' && (
          <IsoBlock
            key="cache-price"
            at={{ x: 0.5, y: 3.3, z: 0 }}
            w={4.8}
            d={1}
            h={0.25}
            tone="macro"
            label="Price → Price: $49"
            labelOn="top"
            active={cache === 'hit'}
            enterFrom={{ x: 3.9, y: -2.7, z: 1 }}
          />
        )}
        {shell !== 'none' && (
          <IsoBlock
            key="shelf-shell"
            at={{ x: 6.5, y: 3.3, z: 0 }}
            w={5}
            d={1}
            h={0.25}
            tone="macro"
            label="product.html (shell)"
            labelOn="top"
            active={shell === 'hit'}
            enterFrom={{ x: -6, y: -2.7, z: 1 }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {req && (
          <IsoBlock
            key="req-product"
            at={{ x: 0.5, y: 6.1, z: 0 }}
            w={4.8}
            d={1.1}
            h={0.4}
            tone={REQ_TONE[req.product]}
            label="Product (resume)"
            active={req.product === 'render'}
            enterFrom={{ x: 0, y: -2, z: 1.5 }}
          />
        )}
        {req?.cart && (
          <IsoBlock
            key="req-cart"
            at={{ x: 0.5, y: 7.6, z: 0 }}
            w={4.8}
            d={1.1}
            h={0.4}
            tone={REQ_TONE[req.cart]}
            label={req.cart === 'wait' ? 'Cart: cookie, 1 s' : 'Cart: 3 items'}
            active={req.cart === 'wait'}
            enterFrom={{ x: 0, y: -2, z: 1.5 }}
          />
        )}
        {cache === 'hit' && req && (
          <IsoArrow key="arrow-cache" from={{ x: 2.9, y: 4.3, z: 0.3 }} to={{ x: 2.9, y: 6.1, z: 0.4 }} color={shades.macro.top} arc={0.8} />
        )}
        {shell === 'hit' && (
          <IsoArrow key="arrow-shell" from={{ x: 9, y: 4.3, z: 0.3 }} to={{ x: 9, y: 6.1, z: 0.2 }} color={shades.macro.top} arc={0.8} />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {slot &&
          ['<h1>Desk lamp</h1>', 'Price: $49'].map((label, i) => (
            <IsoBlock
              key={`page-${i}`}
              at={{ x: ROW.x, y: 6.1 + 0.7 * i, z: 0 }}
              w={ROW.w}
              d={ROW.d}
              h={ROW.h}
              tone="micro"
              label={label}
              labelOn="top"
              enterFrom={{ x: 0, y: -2, z: 1 }}
            />
          ))}
        {slot === 'fallback' && (
          <IsoBlock
            key="page-fallback"
            at={{ x: ROW.x, y: 7.5, z: 0 }}
            w={ROW.w}
            d={ROW.d}
            h={ROW.h}
            tone="neutral"
            label="Loading cart…"
            labelOn="top"
            enterFrom={{ x: 0, y: -2, z: 1 }}
            exitTo={{ x: 0, y: 0, z: 1 }}
          />
        )}
        {slot === 'shown' && (
          <IsoBlock
            key="page-cart"
            at={{ x: ROW.x, y: 7.5, z: 0 }}
            w={ROW.w}
            d={ROW.d}
            h={ROW.h}
            tone="micro"
            label="Cart: 3 items"
            labelOn="top"
            enterFrom={{ x: -6, y: 0, z: 1 }}
          />
        )}
      </AnimatePresence>
    </svg>
  )
}
