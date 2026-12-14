import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, IsoRing, viewBoxFor, type ShadeName } from '../../../iso'
import type { Plate, Step } from './steps'

/*
 * Floor plan (world units), 12 × 9. Three pads step (+3.8, −2.6) so they read nearly level on screen: the text going
 * in on the left, the tokenizer's merge rules in the middle, the tokens (or the bill) on the right.
 *
 *   text     x 0.3..3.5   y 5.4..8.4   one plate per text
 *   rules    x 4.1..7.7   y 2.8..7.0   the merge rules learned so far, newest last
 *   tokens   x 8.1..11.7  y 0.2..5.2   one plate per token: one column up to 6, two columns of 6 beyond that
 */
const COLS = 12
const ROWS = 9
const TEXT = { x: 0.3, y: 5.4 }
const RULES = { x: 4.1, y: 2.8 }
const TOKS = { x: 8.1, y: 0.2 }

const TONE: Record<Plate['state'], ShadeName> = {
  focus: 'stack',
  held: 'macro',
  ok: 'micro',
  cost: 'webapi',
  idle: 'neutral',
}
const fromLeft = { x: -3.8, y: 2.6, z: 0.6 }
const lift = { x: 0, y: 0, z: 1 }

export function Scene({ step }: { step: Step }) {
  const { text, rules, tokens } = step
  const two = tokens.length > 6
  const tokenAt = (i: number) =>
    two
      ? { x: TOKS.x + 0.15 + (i % 2) * 1.75, y: TOKS.y + 0.25 + Math.floor(i / 2) * 0.8 }
      : { x: TOKS.x + 0.2, y: TOKS.y + 0.3 + i * 0.95 }
  const split = tokens.filter((t) => t.state === 'cost').length
  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Text: ${text.map((t) => t.label).join(', ') || 'none'}. Merge rules: ${
        rules.map((r) => r.label).join(', ') || 'none yet'
      }. Tokens (${tokens.length}): ${tokens.map((t) => t.label).join(' | ') || 'none'}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={TEXT.x} y={TEXT.y} w={3.2} d={3} tone="macro" label="text" active={text.some((t) => t.state === 'focus')} />
      <IsoPad x={RULES.x} y={RULES.y} w={3.6} d={4.2} tone="stack" label="merge rules" active={rules.some((r) => r.state === 'focus')} />
      <IsoPad x={TOKS.x} y={TOKS.y} w={3.6} d={5} tone="micro" label={`tokens: ${tokens.length}`} active={tokens.length > 0} />

      {/* Back to front: the tokens, the rules, then the text. A ring marks a sentence that fell apart. */}
      {split > 6 && <IsoRing cx={TOKS.x + 1.8} cy={TOKS.y + 2.6} r={2.3} spinning={false} tone="alert" />}
      <AnimatePresence mode="popLayout">
        {tokens.map((t, i) => (
          <IsoBlock
            key={t.id}
            at={{ ...tokenAt(i), z: 0 }}
            w={two ? 1.65 : 3.2}
            d={two ? 0.6 : 0.75}
            h={t.state === 'cost' ? 0.3 : 0.2}
            tone={TONE[t.state]}
            label={t.label}
            labelOn="top"
            active={t.state === 'focus'}
            enterFrom={fromLeft}
            exitTo={lift}
          />
        ))}
      </AnimatePresence>

      <AnimatePresence mode="popLayout">
        {rules.map((r, i) => (
          <IsoBlock
            key={r.id}
            at={{ x: RULES.x + 0.2, y: RULES.y + 0.4 + i * 0.95, z: 0 }}
            w={3.2}
            d={0.75}
            h={0.25}
            tone={TONE[r.state]}
            label={r.label}
            labelOn="top"
            active={r.state === 'focus'}
            enterFrom={{ x: 0, y: 1, z: 0.6 }}
            exitTo={lift}
          />
        ))}
      </AnimatePresence>

      <AnimatePresence>
        {text.map((t, i) => (
          <IsoBlock
            key={t.id}
            at={{ x: TEXT.x + 0.2, y: TEXT.y + 0.4 + i * 1.1, z: 0 }}
            w={2.8}
            d={0.8}
            h={0.2}
            tone={TONE[t.state]}
            label={t.label}
            labelOn="top"
            active={t.state === 'focus'}
            enterFrom={{ x: 0, y: 1, z: 0.6 }}
            exitTo={lift}
          />
        ))}
      </AnimatePresence>
    </svg>
  )
}
