import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, viewBoxFor, type ShadeName } from '../../../iso'
import type { Bar, Lane, Step } from './steps'

/*
 * Floor plan (world units), 13 × 7. One lane per copy of the function; runs stand on it as bars, in the order they
 * happen (+x), and a bar's height (0.6 z per unit of step data) is how long that run took.
 *
 *   one call   x 0.3..12.9   y 0.3..1.5     bar k at x 4.0 + 0.82k, w 0.64 · slot 0: first call, slot 2: a warm call
 *   lane a     x 0.3..12.9   y 2.1..3.3     slot 0: the first run · slots 2–10: nine runs (later, the turn runs)
 *   lane b     x 0.3..12.9   y 3.9..5.1     slot 0: warm-up run · slots 2–10: the turn runs
 *   verdict    x 6.0..12.6   y 5.7..6.6     front right, clear of the lane names
 *
 * Lane names print on the floor in front of each lane's left end; bars start at x 4.0 so the lane in front never
 * stands on the name behind it.
 */
const COLS = 13
const ROWS = 7
const H = 0.6
const LANE_Y: Record<Lane, number> = { call: 0.3, a: 2.1, b: 3.9 }
const LANE_NAME: Record<Lane, string> = { call: 'a · 1 call', a: 'a · runs', b: 'b · runs' }
const FNS: Lane[] = ['call', 'a', 'b']

const TONE: Record<Bar['state'], ShadeName> = {
  run: 'stack',
  done: 'macro',
  warm: 'neutral',
  best: 'micro',
  cost: 'webapi',
}

export function Scene({ step }: { step: Step }) {
  const { bars, focus, verdict } = step
  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.2)}
      className="h-auto w-full"
      role="img"
      aria-label={`${FNS.map((f) => `${f}: ${bars[f].length} run(s)`).join(', ')}${verdict ? `. Verdict: ${verdict.text}` : ''}`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      {FNS.map((f) => (
        <IsoPad key={`lane-${f}`} x={0.3} y={LANE_Y[f]} w={12.6} d={1.2} tone="macro" label={LANE_NAME[f]} active={f === focus} />
      ))}
      <IsoPad x={6.0} y={5.7} w={6.6} d={0.9} tone="neutral" />

      {FNS.map((f) => (
        <AnimatePresence key={`bars-${f}`}>
          {bars[f].map((bar) => (
            <IsoBlock
              key={bar.id}
              at={{ x: 4.0 + 0.82 * bar.k, y: LANE_Y[f] + 0.15, z: 0 }}
              w={0.64}
              d={0.9}
              h={bar.h * H}
              tone={TONE[bar.state]}
              active={bar.state === 'run' || bar.state === 'best'}
              enterFrom={{ x: 0, y: 0, z: 1 }}
              exitTo={{ x: 0, y: 0, z: 1 }}
            />
          ))}
        </AnimatePresence>
      ))}

      <AnimatePresence mode="popLayout">
        {verdict && (
          <IsoBlock
            key={verdict.text}
            at={{ x: 6.1, y: 5.75, z: 0 }}
            w={6.4}
            d={0.8}
            h={0.15}
            tone={verdict.good ? 'micro' : 'webapi'}
            label={verdict.text}
            labelOn="top"
            enterFrom={{ x: 0, y: 0, z: 1 }}
            exitTo={{ x: 0, y: 0, z: 1 }}
          />
        )}
      </AnimatePresence>
    </svg>
  )
}
