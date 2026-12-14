import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, IsoRing, viewBoxFor, type ShadeName } from '../../../iso'
import type { Plate, Step } from './steps'

/*
 * Floor plan (world units), 12 × 9. Three pads step (+3.8, −2.6) so they read nearly level on screen: the model's raw
 * replies on the left, the checks your code runs in the middle, what your code ends up with on the right.
 *
 *   replies  x 0.3..3.8   y 5.4..8.4   six replies, two columns of three (reply i: column i % 2, row i / 2)
 *   checks   x 4.1..7.7   y 2.8..7.4   up to five checks, in the order validate() runs them
 *   result   x 8.1..11.7  y 0.2..4.4   the sum, the errors, the retries: up to four plates
 */
const COLS = 12
const ROWS = 9
const REPLIES = { x: 0.3, y: 5.4 }
const CHECKS = { x: 4.1, y: 2.8 }
const RESULT = { x: 8.1, y: 0.2 }

const TONE: Record<Plate['state'], ShadeName> = {
  focus: 'stack',
  held: 'macro',
  ok: 'micro',
  bad: 'webapi',
  idle: 'neutral',
}
const fromLeft = { x: -3.8, y: 2.6, z: 0.6 }
const lift = { x: 0, y: 0, z: 1 }

export function Scene({ step }: { step: Step }) {
  const { replies, checks, result } = step
  const badSum = result.findIndex((r) => r.id === 'x-sum' && r.state === 'bad')
  const names = (ps: Plate[]) => ps.map((p) => `${p.label} (${p.state})`).join(', ') || 'none'
  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Replies: ${names(replies)}. Checks: ${names(checks)}. Result: ${names(result)}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={REPLIES.x} y={REPLIES.y} w={3.6} d={3} tone="macro" label="replies" active={replies.some((r) => r.state === 'focus')} />
      <IsoPad x={CHECKS.x} y={CHECKS.y} w={3.6} d={4.6} tone="stack" label="checks" active={checks.some((c) => c.state === 'focus')} />
      <IsoPad x={RESULT.x} y={RESULT.y} w={3.6} d={4.2} tone="micro" label="result" active={result.length > 0} />

      {/* Back to front: the result, the checks, then the replies. A ring marks a sum that went wrong. */}
      {badSum >= 0 && (
        <IsoRing cx={RESULT.x + 1.8} cy={RESULT.y + 0.78 + badSum * 0.95} r={1.9} spinning={false} tone="alert" />
      )}
      <AnimatePresence mode="popLayout">
        {result.map((r, i) => (
          <IsoBlock
            key={r.id}
            at={{ x: RESULT.x + 0.2, y: RESULT.y + 0.4 + i * 0.95, z: 0 }}
            w={3.2}
            d={0.75}
            h={r.state === 'bad' ? 0.3 : 0.2}
            tone={TONE[r.state]}
            label={r.label}
            labelOn="top"
            active={r.state === 'focus'}
            enterFrom={fromLeft}
            exitTo={lift}
          />
        ))}
      </AnimatePresence>

      <AnimatePresence mode="popLayout">
        {checks.map((c, i) => (
          <IsoBlock
            key={c.id}
            at={{ x: CHECKS.x + 0.2, y: CHECKS.y + 0.35 + i * 0.85, z: 0 }}
            w={3.2}
            d={0.65}
            h={0.25}
            tone={TONE[c.state]}
            label={c.label}
            labelOn="top"
            active={c.state === 'focus'}
            enterFrom={{ x: 0, y: 1, z: 0.6 }}
            exitTo={lift}
          />
        ))}
      </AnimatePresence>

      {replies.map((r, i) => (
        <IsoBlock
          key={r.id}
          at={{ x: REPLIES.x + 0.15 + (i % 2) * 1.75, y: REPLIES.y + 0.3 + Math.floor(i / 2) * 0.9, z: 0 }}
          w={1.65}
          d={0.6}
          h={r.state === 'bad' ? 0.3 : 0.2}
          tone={TONE[r.state]}
          label={r.label}
          labelOn="top"
          active={r.state === 'focus'}
        />
      ))}
    </svg>
  )
}
