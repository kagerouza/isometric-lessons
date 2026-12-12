import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, IsoRing, viewBoxFor, type ShadeName } from '../../../iso'
import type { Step } from './steps'

/*
 * Floor plan (world units), 12 × 9. Three pads step (+3.8, −2.6) so they read nearly level on screen: the attacker
 * on the left, ana's token bucket in the middle, ana's account (the password check) on the right.
 *
 *   attacker  x 0.3..3.5   y 5.4..8.4   the guess in flight (back), tries so far, the fake clock (front)
 *   bucket    x 4.1..7.7   y 2.8..6.2   five token slots in a row (back), the limiter's answer (front)
 *   account   x 8.1..11.7  y 0.2..3.6   the password check's answer
 */
const COLS = 12
const ROWS = 9
const ATK = { x: 0.3, y: 5.4 }
const BKT = { x: 4.1, y: 2.8 }
const ACC = { x: 8.1, y: 0.2 }
const SIZE = 5

const CHECK: Record<NonNullable<Step['verdict']>, { tone: ShadeName; label: string }> = {
  wrong: { tone: 'neutral', label: 'wrong password' },
  refused: { tone: 'macro', label: 'never checked' },
  hit: { tone: 'webapi', label: 'logged in!' },
}

export function Scene({ step }: { step: Step }) {
  const { guess, tries, clock, tokens, verdict } = step
  const limited = tokens !== null

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.2)}
      className="h-auto w-full"
      role="img"
      aria-label={`${clock}. Attacker: ${guess ? `guess ${guess}, ` : ''}${tries} tries checked. ${
        limited ? `Bucket: ${tokens} of ${SIZE} tokens` : 'No limiter'
      }${verdict === 'refused' ? ', guess refused' : ''}. Account: ${verdict ? CHECK[verdict].label : 'idle'}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={ATK.x} y={ATK.y} w={3.2} d={3} tone="stack" label="attacker" active={!!guess} />
      <IsoPad
        x={BKT.x}
        y={BKT.y}
        w={3.6}
        d={3.4}
        tone={limited ? 'macro' : 'neutral'}
        label={limited ? 'bucket · ana' : 'no limiter'}
        active={limited}
      />
      <IsoPad x={ACC.x} y={ACC.y} w={3.6} d={3.4} tone="micro" label="ana's account" active={verdict === 'hit'} />

      {/* Back to front: the account, the bucket, then the attacker. */}
      <AnimatePresence>
        {verdict && verdict !== 'refused' && (
          <IsoBlock
            key={`check-${verdict}-${guess}`}
            at={{ x: ACC.x + 0.4, y: ACC.y + 1, z: 0 }}
            w={2.8}
            d={1.2}
            h={verdict === 'hit' ? 0.7 : 0.4}
            tone={CHECK[verdict].tone}
            label={CHECK[verdict].label}
            labelOn="top"
            active={verdict === 'hit'}
            enterFrom={{ x: -3.8, y: 2.6, z: 0.6 }}
            exitTo={{ x: 0, y: 0, z: 1 }}
          />
        )}
      </AnimatePresence>
      {verdict === 'hit' && <IsoRing cx={ACC.x + 1.8} cy={ACC.y + 1.6} r={1.6} spinning={false} tone="alert" />}

      {limited &&
        Array.from({ length: SIZE }, (_, i) => (
          <IsoBlock
            key={`slot-${i}`}
            at={{ x: BKT.x + 0.3 + i * 0.62, y: BKT.y + 0.4, z: 0 }}
            w={0.5}
            d={0.8}
            h={i < (tokens ?? 0) ? 0.5 : 0.05}
            tone={i < (tokens ?? 0) ? 'macro' : 'neutral'}
          />
        ))}
      <AnimatePresence>
        {limited && (
          <IsoBlock
            key={`rate-${verdict === 'refused'}`}
            at={{ x: BKT.x + 0.2, y: BKT.y + 1.7, z: 0 }}
            w={3.2}
            d={0.8}
            h={verdict === 'refused' ? 0.4 : 0.15}
            tone={verdict === 'refused' ? 'micro' : 'macro'}
            label={verdict === 'refused' ? 'refused: empty' : '+1 a minute'}
            labelOn="top"
            active={verdict === 'refused'}
            enterFrom={{ x: 0, y: 0, z: 0.6 }}
            exitTo={{ x: 0, y: 0, z: 0.6 }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {guess && (
          <IsoBlock
            key={`guess-${guess}-${verdict}`}
            at={{ x: ATK.x + 0.2, y: ATK.y + 0.25, z: 0 }}
            w={2.8}
            d={0.8}
            h={0.3}
            tone="stack"
            label={guess}
            labelOn="top"
            enterFrom={{ x: -2, y: 0, z: 1 }}
            exitTo={{ x: 3.8, y: -2.6, z: 0.6 }}
          />
        )}
      </AnimatePresence>
      <IsoBlock
        at={{ x: ATK.x + 0.2, y: ATK.y + 1.2, z: 0 }}
        w={2.8}
        d={0.7}
        h={0.15}
        tone="neutral"
        label={`checked: ${tries}`}
        labelOn="top"
      />
      <IsoBlock
        at={{ x: ATK.x + 0.2, y: ATK.y + 2.1, z: 0 }}
        w={2.8}
        d={0.6}
        h={0.15}
        tone="macro"
        label={clock}
        labelOn="top"
      />
    </svg>
  )
}
