import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, IsoRing, viewBoxFor, type ShadeName } from '../../../iso'
import type { Check, Step, TargetId, TargetState } from './steps'

/*
 * Floor plan (world units), 12 × 9. Three pads step (+4, −2.6) so they read nearly level on screen: the URL as it
 * arrived on the left, the endpoint's decision in the middle (one plate per check, back to front, and what came back
 * in front), and what the server can reach on the right.
 *
 *   request   x 0.2..3.8   y 5.4..8.4   the input (block) + the function handling it (plate)
 *   checks    x 4.2..7.8   y 2.8..7.6   checks at y + 0.3 + i·0.85; the result plate at y + 3.8
 *   reaches   x 8.2..11.8  y 0.2..4.4   admin key, the app, and evil.example once it matters
 */
const COLS = 12
const ROWS = 9
const REQ = { x: 0.2, y: 5.4 }
const MID = { x: 4.2, y: 2.8 }
const DEST = { x: 8.2, y: 0.2 }

const CHECK: Record<Check['kind'], ShadeName> = { code: 'macro', ok: 'micro', fail: 'webapi', off: 'neutral' }
const TARGETS: { id: TargetId; label: string; rest: ShadeName }[] = [
  { id: 'admin', label: 'sk_live_42', rest: 'macro' },
  { id: 'app', label: 'app.example', rest: 'neutral' },
  { id: 'evil', label: 'evil.example', rest: 'neutral' },
]
const toneOf = (state: TargetState, rest: ShadeName): ShadeName =>
  state === 'leak' ? 'webapi' : state === 'ok' ? 'micro' : rest

export function Scene({ step }: { step: Step }) {
  const { fn, input, checks, result, targets } = step
  const shown = TARGETS.filter((t) => targets[t.id])
  const rowY = (i: number) => DEST.y + 0.4 + i * 1.3

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.2)}
      className="h-auto w-full"
      role="img"
      aria-label={`${fn} handles ${input ?? 'nothing yet'}. Checks: ${
        checks.length ? checks.map((c) => `${c.label} (${c.kind})`).join(', ') : 'none'
      }.${result ? ` Returned ${result.label}.` : ''} ${shown.map((t) => `${t.label}: ${targets[t.id]}`).join(', ')}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />

      {/* Rings first, so the plates and their labels sit on top. */}
      {shown.map((t, i) =>
        targets[t.id] === 'leak' ? (
          <IsoRing key={`ring-${t.id}`} cx={DEST.x + 1.8} cy={rowY(i) + 0.4} r={1.4} spinning={false} tone="alert" />
        ) : null,
      )}

      <IsoPad x={REQ.x} y={REQ.y} w={3.6} d={3} tone="stack" label="request" active={!!input} />
      <IsoPad x={MID.x} y={MID.y} w={3.6} d={4.8} tone="macro" label="the endpoint" active={checks.length > 0} />
      <IsoPad x={DEST.x} y={DEST.y} w={3.6} d={4.2} tone="macro" label="what it reaches" active />

      {/* Back to front: what the server reaches (furthest back), the checks, then the request. */}
      <AnimatePresence>
        {shown.map((t, i) => {
          const state = targets[t.id] as TargetState
          return (
            <IsoBlock
              key={`dest-${t.id}`}
              at={{ x: DEST.x + 0.2, y: rowY(i), z: 0 }}
              w={3.2}
              d={0.8}
              h={state === 'rest' ? 0.3 : 0.5}
              tone={toneOf(state, t.rest)}
              label={t.label}
              labelOn="top"
              active={state !== 'rest'}
              enterFrom={{ x: 0, y: 0, z: 2 }}
              exitTo={{ x: 0, y: 0, z: 2 }}
            />
          )
        })}
      </AnimatePresence>

      <AnimatePresence>
        {checks.map((c, i) => (
          <IsoBlock
            key={`${fn}-${i}-${c.label}`}
            at={{ x: MID.x + 0.2, y: MID.y + 0.3 + i * 0.85, z: 0 }}
            w={3.2}
            d={0.7}
            h={c.kind === 'off' ? 0.1 : 0.25}
            tone={CHECK[c.kind]}
            label={c.label}
            labelOn="top"
            active={c.kind === 'fail'}
            enterFrom={{ x: -4, y: 2.6, z: 0.6 }}
            exitTo={{ x: 0, y: 0, z: 1 }}
          />
        ))}
      </AnimatePresence>
      <AnimatePresence>
        {result && (
          <IsoBlock
            key={`result-${fn}-${input}-${result.label}`}
            at={{ x: MID.x + 0.2, y: MID.y + 3.8, z: 0 }}
            w={3.2}
            d={0.8}
            h={0.45}
            tone={result.bad ? 'webapi' : 'micro'}
            label={result.label}
            labelOn="top"
            active={result.bad}
            enterFrom={{ x: 4, y: -2.6, z: 0.6 }}
            exitTo={{ x: 0, y: 0, z: 1 }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {input && (
          <IsoBlock
            key={`in-${input}`}
            at={{ x: REQ.x + 0.1, y: REQ.y + 0.3, z: 0 }}
            w={3.4}
            d={1.2}
            h={0.6}
            tone="stack"
            label={input}
            labelOn="top"
            enterFrom={{ x: -2, y: 0, z: 1 }}
            exitTo={{ x: 0, y: 0, z: 1 }}
          />
        )}
      </AnimatePresence>
      <IsoBlock
        at={{ x: REQ.x + 0.1, y: REQ.y + 1.9, z: 0 }}
        w={3.4}
        d={0.8}
        h={0.2}
        tone="macro"
        label={fn}
        labelOn="top"
      />
    </svg>
  )
}
