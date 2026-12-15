import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, IsoRing, viewBoxFor, type ShadeName } from '../../../iso'
import type { Query, ReqState, ScreenKind, Step } from './steps'

/*
 * Floor plan (world units), 12 × 10. Three pads stepping (+3.8, −2.6) so they read level on screen:
 *
 *   component pad (front left)   x 0.4..4.0, y 5.4..8.8: the component block, the screen plate in front of it
 *   network pad (middle)         x 4.2..7.8, y 2.8..6.2: one plate per request in flight ("r" back, "re" front)
 *   fake fetch pad (back right)  x 8.0..11.6, y 0.2..3.6: the clock and the two fixed delays
 *
 * Requests fly in from the component and, when their answer lands, fly back into the screen plate.
 */
const COLS = 12
const ROWS = 10
const PLATE = { w: 3.2, d: 0.9, h: 0.3 }
const COMP = { x: 0.6, y: 5.6, w: 3.2, d: 1.3, h: 0.8 }
const SCREEN_AT = { x: 0.6, y: 7.5, z: 0 }
const REQ_AT: Record<Query, { x: number; y: number; z: number }> = {
  r: { x: 4.4, y: 3.3, z: 0 },
  re: { x: 4.4, y: 4.7, z: 0 },
}
const DELAY_AT: Record<Query, { x: number; y: number; z: number }> = {
  r: { x: 8.2, y: 1.6, z: 0 },
  re: { x: 8.2, y: 2.6, z: 0 },
}

const reqTone: Record<ReqState, ShadeName> = { flight: 'macro', ignored: 'neutral', dropped: 'neutral' }
const reqLabel = (q: Query, s: ReqState) =>
  s === 'flight' ? `${q} · ${q === 'r' ? 300 : 100} ms` : s === 'ignored' ? `${q} · ignored` : `drop hits:${q}`
const screenTone: Record<ScreenKind, ShadeName> = { empty: 'neutral', fresh: 'micro', stale: 'webapi' }

export function Scene({ step }: { step: Step }) {
  const { comp, reqs, screen, clock } = step
  const rendering = comp.state === 'render'

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2)}
      className="h-auto w-full"
      role="img"
      aria-label={`${comp.name} with q = ${comp.q}. Requests: ${
        reqs.map((r) => `${r.q} ${r.state}`).join(', ') || 'none'
      }. Screen: ${screen.text} (${screen.kind}). Clock ${clock} ms.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={8.0} y={0.2} w={3.6} d={3.4} tone="neutral" label="fake fetch" />
      <IsoPad x={4.2} y={2.8} w={3.6} d={3.4} tone="macro" label="network" active={reqs.some((r) => r.state === 'flight')} />
      <IsoPad x={0.4} y={5.4} w={3.6} d={3.4} tone="neutral" label="component" active={rendering} />

      {/* Alert ring first, so the plate it marks is drawn on top of it. */}
      {screen.kind === 'stale' && <IsoRing cx={2.2} cy={7.95} r={1.7} spinning tone="alert" />}

      <IsoBlock at={{ x: 8.2, y: 0.5, z: 0 }} {...PLATE} tone="neutral" label={`clock ${clock} ms`} labelOn="top" />
      {(['r', 're'] as Query[]).map((q) => (
        <IsoBlock
          key={`delay-${q}`}
          at={DELAY_AT[q]}
          {...PLATE}
          tone="neutral"
          label={`${q}: ${q === 'r' ? 300 : 100} ms`}
          labelOn="top"
        />
      ))}

      <AnimatePresence>
        {reqs.map((r) => (
          <IsoBlock
            key={`req-${r.id}`}
            at={REQ_AT[r.q]}
            {...PLATE}
            tone={reqTone[r.state]}
            label={reqLabel(r.q, r.state)}
            labelOn="top"
            active={r.state === 'flight'}
            enterFrom={{ x: -3.8, y: 2.6, z: 0.6 }}
            exitTo={{ x: -3.8, y: 3.4, z: 0.6 }}
          />
        ))}
      </AnimatePresence>

      <IsoBlock
        at={{ x: COMP.x, y: COMP.y, z: 0 }}
        w={COMP.w}
        d={COMP.d}
        h={COMP.h}
        tone={rendering ? 'stack' : 'neutral'}
        label={`${comp.name} q='${comp.q}'`}
        active={rendering}
      />

      <AnimatePresence>
        <IsoBlock
          key={`screen-${screen.id}`}
          at={SCREEN_AT}
          w={3.2}
          d={0.9}
          h={0.25}
          tone={screenTone[screen.kind]}
          label={screen.text}
          labelOn="top"
          active={screen.kind === 'stale'}
          enterFrom={{ x: 3.8, y: -3.0, z: 0.8 }}
        />
      </AnimatePresence>
    </svg>
  )
}
