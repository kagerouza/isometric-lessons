import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, viewBoxFor, type ShadeName } from '../../../iso'
import type { Step, Way } from './steps'

/*
 * Floor plan (world units), 12 × 9. Three pads step (+3.8, −2.6) so they read level on screen: the app on the left,
 * the network in the middle, PostgreSQL on the right. Each round trip is a thin plate stacked on the network pad, one
 * tower per way of loading; towers stand in a row from back (one by one) to front (batch), so the tall one never
 * hides the short ones' labels.
 *
 *   app        x 0.3..3.5   y 5.2..8.2   what the app holds
 *   network    x 4.1..7.3   y 2.6..6.6   towers at y 2.9, 4.15, 5.4
 *   postgres   x 7.9..11.1  y 0.0..3.0   the two tables
 */
const COLS = 12
const ROWS = 9
const WAYS: Way[] = ['one', 'join', 'batch']
const NAME: Record<Way, string> = { one: 'N+1', join: 'join', batch: 'batch' }
const LANE = { x: 4.1, y: 2.6 }
const PLATE = 0.12

export function Scene({ step }: { step: Step }) {
  const { trips, focus, app } = step

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.6)}
      className="h-auto w-full"
      role="img"
      aria-label={`Round trips: ${
        WAYS.filter((w) => trips[w] !== undefined)
          .map((w) => `${NAME[w]} ${trips[w]}`)
          .join(', ') || 'none yet'
      }.${app ? ` The app holds ${app}.` : ''}`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={7.9} y={0} w={3.2} d={3} tone="macro" label="postgres" active />
      <IsoBlock at={{ x: 8.1, y: 0.3, z: 0 }} w={2.8} d={1} h={0.4} tone="macro" label="authors · 4" />
      <IsoBlock at={{ x: 8.1, y: 1.7, z: 0 }} w={2.8} d={1} h={0.4} tone="macro" label="posts · 20" />

      <IsoPad x={LANE.x} y={LANE.y} w={3.2} d={4} tone="neutral" label="network" active={focus !== undefined} />
      {WAYS.map((w, k) => {
        const n = trips[w]
        if (n === undefined) return null
        const tone: ShadeName = w === 'one' ? 'webapi' : 'micro'
        return (
          <g key={w}>
            <AnimatePresence>
              {Array.from({ length: n }, (_, i) => (
                <IsoBlock
                  key={`${w}-${i}`}
                  at={{ x: LANE.x + 0.2, y: LANE.y + 0.3 + k * 1.25, z: i * PLATE }}
                  w={2.8}
                  d={0.9}
                  h={PLATE - 0.02}
                  tone={focus === w && i === n - 1 ? 'stack' : tone}
                  label={i === n - 1 ? `${NAME[w]} · ${n}` : undefined}
                  labelOn="top"
                  enterFrom={{ x: -3.8, y: 2.6, z: 0.5 }}
                  exitTo={{ x: 0, y: 0, z: 1 }}
                />
              ))}
            </AnimatePresence>
          </g>
        )
      })}

      <IsoPad x={0.3} y={5.2} w={3.2} d={3} tone="macro" label="app" active={app !== undefined} />
      <AnimatePresence>
        {app && (
          <IsoBlock
            key={`app-${app}`}
            at={{ x: 0.5, y: 5.6, z: 0 }}
            w={2.8}
            d={1.2}
            h={0.4}
            tone={app.includes('names') || app.includes('joined rows') ? 'micro' : 'macro'}
            label={app}
            labelOn="top"
            enterFrom={{ x: 3.8, y: -2.6, z: 1 }}
            exitTo={{ x: 0, y: 0, z: 1 }}
          />
        )}
      </AnimatePresence>
    </svg>
  )
}
