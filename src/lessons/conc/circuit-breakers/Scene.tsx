import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, IsoRing, viewBoxFor, type ShadeName } from '../../../iso'
import type { BreakerState, Outcome, Step } from './steps'

/*
 * Floor plan (world units), 15 × 9. Time runs along +x: slot i is the call at t = 10·i. Each pad's label is drawn
 * just in front of it, so the bands leave a 1 unit gap for it.
 *
 *   API timeline   y 0.2..1.0   "API down" under slots 0–5, "API up" under slots 6–9
 *   no breaker     y 2.0..3.2   one plate per call, then a "hits" counter at the end
 *   breaker        y 4.2..5.4   the same, through the breaker
 *   breaker state  y 6.4..7.6   closed · open · half-open, the current one lit
 *
 * slot i: x 0.4 + 1.2·i .. + 1.0; counters at x 12.7.
 */
const COLS = 15
const ROWS = 9
const SX = (i: number) => 0.4 + i * 1.2
const LANE = { plain: 2.0, guarded: 4.2 }

const TONE: Record<Outcome, ShadeName> = { ok: 'micro', fail: 'webapi', fast: 'neutral' }
const STATES: { id: BreakerState; x: number }[] = [
  { id: 'closed', x: 0.4 },
  { id: 'open', x: 3.6 },
  { id: 'half-open', x: 6.8 },
]

export function Scene({ step }: { step: Step }) {
  const { plain, guarded, state, focus, reached, tripped } = step
  const lanes = [
    { id: 'plain' as const, label: 'no breaker', calls: plain },
    { id: 'guarded' as const, label: 'breaker', calls: guarded },
  ]

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 1.4)}
      className="h-auto w-full"
      role="img"
      aria-label={`No breaker: ${plain.join(' ') || 'not run'}. Breaker: ${guarded.join(' ') || 'not run'}. Breaker state: ${state}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={0.2} y={0.2} w={7.3} d={0.8} tone="webapi" label="API down" active />
      <IsoPad x={7.5} y={0.2} w={4.9} d={0.8} tone="micro" label="API up" active />
      {lanes.map((l) => (
        <IsoPad
          key={l.id}
          x={0.2}
          y={LANE[l.id]}
          w={14.4}
          d={1.2}
          tone="macro"
          label={l.label}
          active={focus === l.id}
        />
      ))}
      <IsoPad x={0.2} y={6.4} w={9.8} d={1.2} tone="neutral" label="breaker state" active={focus === 'guarded'} />

      {STATES.map((s) => (
        <IsoBlock
          key={s.id}
          at={{ x: s.x, y: 6.6, z: 0 }}
          w={2.8}
          d={0.8}
          h={0.2}
          tone={s.id === state ? (state === 'open' ? 'webapi' : 'stack') : 'neutral'}
          label={s.id}
          labelOn="top"
          active={s.id === state && focus === 'guarded'}
        />
      ))}
      {tripped && <IsoRing cx={5} cy={7} r={1.3} spinning={false} tone="alert" />}

      {lanes.map((l) => (
        <g key={`calls-${l.id}`}>
          <AnimatePresence>
            {l.calls.map((o, i) => (
              <IsoBlock
                key={`${l.id}-${i}`}
                at={{ x: SX(i), y: LANE[l.id] + 0.2, z: 0 }}
                w={1.0}
                d={0.8}
                h={o === 'fast' ? 0.15 : 0.35}
                tone={TONE[o]}
                label={o}
                labelOn="top"
                active={focus === l.id && i === l.calls.length - 1}
                enterFrom={{ x: 0, y: 0, z: 1 }}
                exitTo={{ x: 0, y: 0, z: 1 }}
              />
            ))}
          </AnimatePresence>
          {reached[l.id] !== undefined && (
            <IsoBlock
              at={{ x: 12.7, y: LANE[l.id] + 0.2, z: 0 }}
              w={1.8}
              d={0.8}
              h={0.2}
              tone="macro"
              label={`hits ${reached[l.id]}`}
              labelOn="top"
            />
          )}
        </g>
      ))}
    </svg>
  )
}
