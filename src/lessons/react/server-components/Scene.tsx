import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoLink, IsoPad, shades, viewBoxFor, type ShadeName } from '../../../iso'
import type { BrowserId, ServerId, State, Step } from './steps'

/*
 * A simplified model of the RSC protocol. Floor plan (world units), 18 × 7, three zones left to
 * right (+x runs to the lower right on screen). Inside each zone the tree steps (+2.2, +2.2) per
 * level and siblings sit on the anti-diagonal.
 *
 *   server pad   x 0.2..7.3,   y 0.2..6.6   ProductPage (2.0, 1.9) · db (5.2, 0.9)
 *                                           Price (2.8, 5.5) · ref AddToCart (5.6, 2.7)
 *   payload pad  x 7.6..10.9,  y 0.6..6.2   six thin rows at x 7.75, y 0.9 + 0.85 i
 *   browser pad  x 11.2..18.0, y 0.2..6.6   <article> (12.9, 1.9) · AddToCart.jsx (16.4, 0.8)
 *                                           <h1> <p> (13.8, 5.4) · AddToCart (16.4, 2.8) · <button> (16.7, 5.1)
 */
const COLS = 18
const ROWS = 7
const BLOCK = { w: 3, d: 1.4, h: 0.7 }
const HOST = { w: 3, d: 1.4, h: 0.4 }

type Box = { x: number; y: number; w: number; d: number; h: number; label: string }

const SERVER: Record<ServerId, Box> = {
  page: { x: 2.0, y: 1.9, ...BLOCK, label: 'ProductPage' },
  db: { x: 5.2, y: 0.9, w: 2, d: 0.9, h: 0.5, label: 'db' },
  price: { x: 2.8, y: 5.5, ...BLOCK, label: 'Price' },
  ref: { x: 5.6, y: 2.7, ...BLOCK, label: 'ref AddToCart' },
}
const BROWSER: Record<BrowserId, Box> = {
  article: { x: 12.9, y: 1.9, ...HOST, label: '<article>' },
  bundle: { x: 16.4, y: 0.8, w: 2.8, d: 0.8, h: 0.25, label: 'AddToCart.jsx' },
  html: { x: 13.8, y: 5.4, ...HOST, label: '<h1> <p>' },
  cart: { x: 16.4, y: 2.8, ...BLOCK, label: 'AddToCart' },
  button: { x: 16.7, y: 5.1, w: 2.6, d: 1.0, h: 0.3, label: '' },
}
const SERVER_ORDER: ServerId[] = ['db', 'page', 'ref', 'price'] // back to front
const BROWSER_ORDER: BrowserId[] = ['bundle', 'article', 'cart', 'html', 'button']
const SERVER_EDGES: [ServerId, ServerId][] = [
  ['page', 'price'],
  ['page', 'ref'],
]
const BROWSER_EDGES: [BrowserId, BrowserId][] = [
  ['article', 'html'],
  ['article', 'cart'],
  ['cart', 'button'],
]
const ROW_LABELS = ['<article>', '<h1>Desk lamp', '<p>$49.99', '@1 = ref', '<@1 id={7} />', '</article>']

const tone: Record<State, ShadeName> = { idle: 'neutral', render: 'stack', done: 'macro', pending: 'webapi', skip: 'micro' }

const corner = (b: Box) => ({ x: b.x - b.w / 2, y: b.y - b.d / 2, z: 0 })
const mid = (b: Box) => ({ x: b.x, y: b.y, z: 0 })

export function Scene({ step }: { step: Step }) {
  const { focus, server, rows, browser, button } = step

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Simplified model. Server: ${SERVER_ORDER.filter((id) => server[id])
        .map((id) => `${SERVER[id].label} ${server[id]}`)
        .join(', ')}. Payload rows: ${rows}. Browser: ${
        BROWSER_ORDER.filter((id) => browser[id])
          .map((id) => `${BROWSER[id].label || 'button'} ${browser[id]}`)
          .join(', ') || 'nothing yet'
      }.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={0.2} y={0.2} w={7.1} d={6.4} tone="neutral" label="server" active={focus === 'server'} />
      <IsoPad x={7.6} y={0.6} w={3.3} d={5.6} tone="neutral" label="payload" active={focus === 'payload'} />
      <IsoPad x={11.2} y={0.2} w={6.8} d={6.4} tone="neutral" label="browser" active={focus === 'browser'} />

      <AnimatePresence>
        {SERVER_EDGES.filter(([a, b]) => server[a] && server[b]).map(([a, b]) => (
          <IsoLink
            key={`s-edge-${b}`}
            from={mid(SERVER[a])}
            to={mid(SERVER[b])}
            color={server[b] === 'render' ? shades.stack.top : shades.neutral.edge}
            active={server[b] === 'render'}
          />
        ))}
        {server.page && server.db && (
          <IsoLink
            key="s-edge-db"
            from={mid(SERVER.page)}
            to={mid(SERVER.db)}
            color={server.db === 'render' ? shades.webapi.left : shades.neutral.edge}
            dashed
          />
        )}
        {BROWSER_EDGES.filter(([a, b]) => browser[a] && browser[b]).map(([a, b]) => (
          <IsoLink key={`b-edge-${b}`} from={mid(BROWSER[a])} to={mid(BROWSER[b])} color={shades.neutral.edge} />
        ))}
      </AnimatePresence>

      <AnimatePresence>
        {SERVER_ORDER.filter((id) => server[id]).map((id) => {
          const b = SERVER[id]
          const s = server[id]!
          return (
            <IsoBlock
              key={`server-${id}`}
              at={corner(b)}
              w={b.w}
              d={b.d}
              h={b.h}
              tone={tone[s]}
              label={b.label}
              active={s === 'render' || s === 'pending'}
              enterFrom={{ x: 0, y: -1.5, z: 1.5 }}
            />
          )
        })}
      </AnimatePresence>

      <AnimatePresence>
        {ROW_LABELS.slice(0, rows).map((label, i) => (
          <IsoBlock
            key={`row-${i}`}
            at={{ x: 7.75, y: 0.9 + 0.85 * i, z: 0 }}
            w={3}
            d={0.7}
            h={0.2}
            tone={i === 3 || i === 4 ? 'micro' : focus === 'payload' ? 'stack' : 'macro'}
            label={label}
            labelOn="top"
            enterFrom={{ x: -3, y: 0, z: 1 }}
          />
        ))}
      </AnimatePresence>

      <AnimatePresence>
        {BROWSER_ORDER.filter((id) => browser[id]).map((id) => {
          const b = BROWSER[id]
          const s = browser[id]!
          const thin = id === 'bundle' || id === 'button' || id === 'article' || id === 'html'
          return (
            <IsoBlock
              key={`browser-${id}`}
              at={corner(b)}
              w={b.w}
              d={b.d}
              h={b.h}
              tone={tone[s]}
              label={id === 'button' ? button : b.label}
              labelOn={thin ? 'top' : 'front'}
              active={s === 'render' || s === 'pending'}
              enterFrom={{ x: -3, y: 0, z: 1.5 }}
            />
          )
        })}
      </AnimatePresence>
    </svg>
  )
}
