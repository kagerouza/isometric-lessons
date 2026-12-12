import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoLink, IsoPad, IsoRing, shades, viewBoxFor, type ShadeName } from '../../../iso'
import type { BrowserState, ServerId, ServerState, Step } from './steps'

/*
 * Floor plan (world units), 16 × 8. Server on the left, the browser on the right; between them the two
 * things that cross: the JS bundle (back) and the RSC payload (front).
 *
 *   server pad   x 0.2..6.6,   y 0.2..7.6   Page (2.4, 1.2) · Toggle ref (5.0, 2.6) and Stock (2.2, 5.4)
 *                                           on the anti-diagonal
 *   bundle pad   x 7.0..10.8,  y 0.2..3.4   one plate per source file at y 0.5 + 1.0 i (x 7.2, w 3.4)
 *   payload pad  x 7.0..10.8,  y 4.4..7.6   three rows at y 4.6 + 1.0 i
 *   browser pad  x 11.2..15.8, y 0.2..7.6   Toggle (12.8, 1.2) · <button> (12.4, 4.6) and the children
 *                                           slot (14.5, 2.5) on the anti-diagonal
 */
const COLS = 16
const ROWS = 8

const BLOCK = { w: 3, d: 1.4, h: 0.7 }
const SERVER: Record<ServerId, { x: number; y: number; label: string }> = {
  page: { x: 2.4, y: 1.2, label: 'Page' },
  toggle: { x: 5.0, y: 2.6, label: 'Toggle (ref)' },
  stock: { x: 2.2, y: 5.4, label: 'Stock' },
}
const SERVER_ORDER: ServerId[] = ['page', 'toggle', 'stock']

const FILES = [
  { id: 'page', label: 'page.tsx: none', shipped: false },
  { id: 'stock', label: 'stock.tsx: none', shipped: false },
  { id: 'toggle', label: 'toggle.tsx 372 B', shipped: true },
]
const ROWS_LABELS = ['7: ref "Toggle"', '$L7 label, $L8', '8: <p>3 in stock']

const serverTone: Record<ServerState, ShadeName> = { idle: 'neutral', render: 'stack', static: 'macro', ref: 'micro' }
const browserTone: Record<BrowserState, ShadeName> = { html: 'neutral', live: 'micro', render: 'stack' }

const at = (c: { x: number; y: number }, w: number, d: number) => ({ x: c.x - w / 2, y: c.y - d / 2, z: 0 })
const TOGGLE_B = { x: 12.8, y: 1.2 }
const BUTTON_B = { x: 12.4, y: 4.6 }
const SLOT_B = { x: 14.5, y: 2.5 }

export function Scene({ step }: { step: Step }) {
  const { focus, server, browser } = step
  const present = SERVER_ORDER.filter((id) => server[id])

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Server: ${present.map((id) => `${SERVER[id].label} ${server[id]}`).join(', ')}. ${
        step.bundle ? 'Bundle: only toggle.tsx shipped. ' : ''
      }Payload rows: ${step.rows}. ${browser ? `Browser: Toggle ${browser.toggle}, children ${browser.open ? 'shown' : 'hidden'}.` : 'Browser: empty.'}${
        step.error ? ' Build failed: a function prop cannot cross.' : ''
      }`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={0.2} y={0.2} w={6.4} d={7.4} tone="neutral" label="server" active={focus === 'server'} />
      <IsoPad x={7.0} y={0.2} w={3.8} d={3.2} tone="neutral" label=".next/static" active={focus === 'bundle'} />
      <IsoPad x={7.0} y={4.4} w={3.8} d={3.2} tone="neutral" label="rsc payload" active={focus === 'payload'} />
      <IsoPad x={11.2} y={0.2} w={4.6} d={7.4} tone="neutral" label="browser" active={focus === 'browser'} />

      {step.error && (
        <IsoRing key="alert" cx={SERVER.toggle.x} cy={SERVER.toggle.y} r={1.5} spinning tone="alert" label="onOpen" />
      )}

      {/* Server: Page created both elements; Toggle is only a pointer. */}
      <AnimatePresence>
        {present.includes('toggle') && (
          <IsoLink key="s-edge-toggle" from={{ ...SERVER.page, z: 0 }} to={{ ...SERVER.toggle, z: 0 }} color={shades.neutral.edge} dashed />
        )}
        {present.includes('stock') && (
          <IsoLink
            key="s-edge-stock"
            from={{ ...SERVER.page, z: 0 }}
            to={{ ...SERVER.stock, z: 0 }}
            color={server.stock === 'render' ? shades.stack.top : shades.neutral.edge}
            active={server.stock === 'render'}
          />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {present.map((id) => {
          const s = server[id]!
          const ref = s === 'ref'
          return (
            <IsoBlock
              key={`server-${id}`}
              at={at(SERVER[id], BLOCK.w, BLOCK.d)}
              {...BLOCK}
              h={ref ? 0.3 : BLOCK.h}
              tone={serverTone[s]}
              label={SERVER[id].label}
              labelOn={ref ? 'top' : 'front'}
              active={s === 'render'}
            />
          )
        })}
      </AnimatePresence>

      {/* Bundle check: which source files have code in .next/static. */}
      <AnimatePresence>
        {step.bundle &&
          FILES.map((f, i) => (
            <IsoBlock
              key={`bundle-${f.id}`}
              at={{ x: 7.2, y: 0.5 + i * 1.0, z: 0 }}
              w={3.4}
              d={0.75}
              h={f.shipped ? 0.3 : 0.12}
              tone={f.shipped ? 'micro' : 'neutral'}
              label={f.label}
              labelOn="top"
              active={f.shipped && focus === 'bundle'}
              enterFrom={{ x: -3, y: 0, z: 1 }}
            />
          ))}
      </AnimatePresence>

      <AnimatePresence>
        {ROWS_LABELS.slice(0, step.rows).map((label, i) => (
          <IsoBlock
            key={`row-${i}`}
            at={{ x: 7.2, y: 4.6 + i * 1.0, z: 0 }}
            w={3.4}
            d={0.75}
            h={0.2}
            tone={focus === 'payload' ? 'stack' : 'micro'}
            label={label}
            labelOn="top"
            enterFrom={{ x: -3, y: 0, z: 1 }}
          />
        ))}
      </AnimatePresence>

      {/* Browser: Toggle owns the button and a slot for whatever children it was given. */}
      {browser && (
        <>
          <IsoLink key="b-edge-button" from={{ ...TOGGLE_B, z: 0 }} to={{ ...BUTTON_B, z: 0 }} color={shades.neutral.edge} />
          <IsoLink key="b-edge-slot" from={{ ...TOGGLE_B, z: 0 }} to={{ ...SLOT_B, z: 0 }} color={shades.neutral.edge} dashed={!browser.open} />
        </>
      )}
      <AnimatePresence>
        {browser && (
          <IsoBlock
            key="browser-toggle"
            at={at(TOGGLE_B, BLOCK.w, BLOCK.d)}
            {...BLOCK}
            tone={browserTone[browser.toggle]}
            label="Toggle"
            active={browser.toggle === 'render'}
            enterFrom={{ x: -3, y: 0, z: 1.5 }}
          />
        )}
        {browser && (
          <IsoBlock
            key={`browser-slot-${browser.open}`}
            at={at(SLOT_B, 2.6, 0.9)}
            w={2.6}
            d={0.9}
            h={0.25}
            tone={browser.open ? 'micro' : 'neutral'}
            label={browser.open ? '<p>3 in stock' : 'children: off'}
            labelOn="top"
            enterFrom={{ x: -2, y: 0, z: 1 }}
          />
        )}
        {browser && (
          <IsoBlock
            key="browser-button"
            at={at(BUTTON_B, 2.6, 0.9)}
            w={2.6}
            d={0.9}
            h={0.25}
            tone={browser.toggle === 'html' ? 'neutral' : 'micro'}
            label="<button>"
            labelOn="top"
            enterFrom={{ x: -2, y: 0, z: 1 }}
          />
        )}
      </AnimatePresence>
    </svg>
  )
}
