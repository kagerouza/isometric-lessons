import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoLink, IsoPad, IsoRing, shades, viewBoxFor, type ShadeName } from '../../../iso'
import type { SlotContent, State, Step } from './steps'

/*
 * Floor plan (world units), 12 × 9. The route tree sits at the back, the request on the front row.
 *
 *   layout.tsx block   x 0.5..3.5,  y 1.3..2.7   (the root layout, parent of both slots)
 *   children slot pad  x 4.8..9.4,  y 0.3..2.9   content block at (5.1, 0.9), w 4
 *   @modal slot pad    x 1.6..6.2,  y 3.5..6.1   content block at (1.9, 4.1), w 4
 *                      (the two slots sit on the anti-diagonal, one level forward of the layout)
 *   browser pad        x 7.0..11.7, y 4.0..8.6   url plate y 4.3 · page plate y 5.3 · dialog floats above it
 *   request pad        x 0.2..6.8,  y 6.6..8.6   one plate: the request in flight
 */
const COLS = 12
const ROWS = 9

const LAYOUT = { x: 0.5, y: 1.3, w: 3, d: 1.4, h: 0.7 }
const KIDS = { x: 4.8, y: 0.3, w: 4.6, d: 2.6 }
const MODAL = { x: 1.6, y: 3.5, w: 4.6, d: 2.6 }
const BROWSER = { x: 7.0, y: 4.0, w: 4.7, d: 4.6 }
const REQUEST = { x: 0.2, y: 6.6, w: 6.6, d: 2.0 }

const tone: Record<State, ShadeName> = { idle: 'neutral', render: 'stack', static: 'macro', sent: 'micro', dynamic: 'webapi' }

function SlotBlock({ zone, at, content }: { zone: string; at: { x: number; y: number }; content?: SlotContent }) {
  return (
    <AnimatePresence>
      {content && (
        <IsoBlock
          key={`${zone}-${content.id}`}
          at={{ ...at, z: 0 }}
          w={4}
          d={1.4}
          h={0.6}
          tone={tone[content.state]}
          label={content.label}
          active={content.state === 'render'}
          enterFrom={{ x: 0, y: 0, z: 2 }}
          exitTo={{ x: 0, y: 0, z: 2 }}
        />
      )}
    </AnimatePresence>
  )
}

export function Scene({ step }: { step: Step }) {
  const { focus, screen } = step
  const linkColor = shades.neutral.edge
  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Root layout ${step.layout}. children slot: ${step.children?.label ?? 'empty'}. @modal slot: ${
        step.modal?.label ?? 'empty'
      }. Browser at ${screen.url ?? 'nothing'}${screen.page ? `, showing ${screen.page}` : ''}${
        screen.dialog ? ` with a dialog ${screen.dialog} on top` : ''
      }.${step.request ? ` Request: ${step.request.label}.` : ''}${step.error ? ' The build failed.' : ''}`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />

      <IsoPad {...KIDS} tone="neutral" label="children" active={focus === 'children'} />
      <IsoPad {...MODAL} tone="neutral" label="@modal" active={focus === 'modal'} />
      <IsoPad {...BROWSER} tone="micro" label="browser" active={focus === 'browser'} />
      <IsoPad {...REQUEST} tone="webapi" label="request" active={focus === 'request'} />

      <IsoLink from={{ x: 2, y: 2 }} to={{ x: 7.1, y: 1.6 }} color={linkColor} />
      <IsoLink from={{ x: 2, y: 2 }} to={{ x: 3.9, y: 4.8 }} color={linkColor} />

      {step.error && <IsoRing cx={2} cy={2} r={1.9} spinning tone="alert" label="build error" />}

      <IsoBlock
        at={{ x: LAYOUT.x, y: LAYOUT.y, z: 0 }}
        w={LAYOUT.w}
        d={LAYOUT.d}
        h={LAYOUT.h}
        tone={tone[step.layout]}
        label="layout.tsx"
        active={focus === 'layout'}
      />

      <SlotBlock zone="kids" at={{ x: 5.1, y: 0.9 }} content={step.children} />
      <SlotBlock zone="modal" at={{ x: 1.9, y: 4.1 }} content={step.modal} />

      {/* The browser tab: url bar, the page, and a dialog floating over it. */}
      <AnimatePresence>
        {screen.url && (
          <IsoBlock
            key="screen-url"
            at={{ x: 7.3, y: 4.3, z: 0 }}
            w={4.1}
            d={0.7}
            h={0.1}
            tone="neutral"
            label={screen.url}
            labelOn="top"
          />
        )}
        {screen.page && (
          <IsoBlock
            key={`screen-page-${screen.page}`}
            at={{ x: 7.3, y: 5.3, z: 0 }}
            w={4.1}
            d={2.6}
            h={0.15}
            tone={screen.page === '404' ? 'neutral' : 'micro'}
            label={screen.page}
            labelOn="top"
          />
        )}
        {screen.dialog && (
          <IsoBlock
            key="screen-dialog"
            at={{ x: 7.9, y: 6.1, z: 0.7 }}
            w={3.1}
            d={1.3}
            h={0.15}
            tone={focus === 'browser' ? 'stack' : 'micro'}
            label="<dialog>"
            labelOn="top"
            enterFrom={{ x: 0, y: 0, z: 1.5 }}
            exitTo={{ x: 0, y: 0, z: 1.5 }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {step.request && (
          <IsoBlock
            key={`req-${step.request.id}`}
            at={{ x: 0.5, y: 7.1, z: 0 }}
            w={6.1}
            d={1.0}
            h={0.2}
            tone="webapi"
            label={step.request.label}
            labelOn="top"
            active={focus === 'request'}
            enterFrom={{ x: -2, y: 0, z: 1 }}
            exitTo={{ x: 3, y: 0, z: 1 }}
          />
        )}
      </AnimatePresence>
    </svg>
  )
}
