import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, IsoRing, viewBoxFor, type ShadeName } from '../../../iso'
import { LOAD, SERVED, type Policy, type Step } from './steps'

/*
 * Floor plan (world units), 13 × 6. Time runs along +x: one column per tick of the fake clock.
 *
 *   timeline   x 0.3..12.7  y 0.4..2.0   one bar per tick, height = requests that tick
 *   server     x 0.3..12.7  y 2.3..3.1   down for ticks 0–1, then up with a limit of 4
 *   results    x 0.3..12.7  y 3.6..4.6   one plate per policy: clients done out of 10
 */
const COLS = 13
const ROWS = 6
const TICKS = 14
const X0 = 0.45
const DX = 0.875
const PER_REQ = 0.2
const POLICIES: Policy[] = ['immediate', 'backoff', 'jitter']

const tickX = (t: number) => X0 + t * DX

export function Scene({ step }: { step: Step }) {
  const { policy, shown, done, ring } = step
  const load = policy ? LOAD[policy].slice(0, shown) : []
  const served = policy ? SERVED[policy] : []

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.6)}
      className="h-auto w-full"
      role="img"
      aria-label={`${policy ? `${policy}: requests per tick ${load.join(' ')}` : 'No run yet'}. ${POLICIES.filter(
        (p) => done[p] !== undefined,
      )
        .map((p) => `${p} done ${done[p]} of 10`)
        .join(', ')}`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={0.3} y={0.4} w={12.4} d={1.6} tone="macro" active={!!policy} />

      <AnimatePresence>
        {load.map((n, t) => {
          const ok = served[t] > 0
          const tone: ShadeName = n === 0 ? 'neutral' : ok ? 'micro' : 'webapi'
          return (
            <IsoBlock
              key={`${policy}-${t}`}
              at={{ x: tickX(t), y: 0.8, z: 0 }}
              w={0.6}
              d={0.8}
              h={n === 0 ? 0.06 : n * PER_REQ}
              tone={tone}
              label={n === 0 ? undefined : String(n)}
              active={ring === t}
              enterFrom={{ x: 0, y: 0, z: 1.5 }}
              exitTo={{ x: 0, y: 0, z: 1.5 }}
            />
          )
        })}
      </AnimatePresence>
      {ring !== undefined && <IsoRing cx={tickX(ring) + 0.3} cy={1.2} r={0.75} spinning={false} tone="alert" />}

      {/* The server's state along the same time axis. */}
      <IsoBlock at={{ x: X0 - 0.1, y: 2.3, z: 0 }} w={DX * 2 - 0.1} d={0.8} h={0.2} tone="webapi" label="down" labelOn="top" />
      <IsoBlock
        at={{ x: tickX(2) - 0.1, y: 2.3, z: 0 }}
        w={DX * (TICKS - 2) - 0.1}
        d={0.8}
        h={0.2}
        tone="macro"
        label="up · at most 4 per tick"
        labelOn="top"
      />

      {POLICIES.map((p, i) => {
        const result = done[p]
        const tone: ShadeName =
          result === undefined ? (p === policy ? 'stack' : 'neutral') : result === 10 ? 'micro' : 'webapi'
        return (
          <IsoBlock
            key={`result-${p}`}
            at={{ x: 0.3 + i * 4.2, y: 3.6, z: 0 }}
            w={4}
            d={1}
            h={0.25}
            tone={tone}
            label={result === undefined ? p : `${p} ${result}/10`}
            labelOn="top"
            active={p === policy}
          />
        )
      })}
    </svg>
  )
}
