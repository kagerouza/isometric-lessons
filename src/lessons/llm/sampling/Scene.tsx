import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, IsoRing, viewBoxFor, type ShadeName } from '../../../iso'
import type { Plate, Step } from './steps'

/*
 * Floor plan (world units), 12 × 9. Three pads step (+3.8, −2.6) so they read nearly level on screen: the prompt and
 * its settings on the left, the next-word options in the middle (bars whose height is the probability, likeliest at
 * the back so every top shows), the words drawn on the right.
 *
 *   prompt   x 0.3..3.5   y 5.4..8.4   the prompt, the temperature
 *   options  x 4.1..7.3   y 2.8..7.0   three bars, 1.3 apart
 *   draws    x 7.9..11.5  y 0.2..4.2   eight draws in two columns of four
 */
const COLS = 12
const ROWS = 9
const PROMPT = { x: 0.3, y: 5.4 }
const OPTS = { x: 4.1, y: 2.8 }
const DRAWS = { x: 7.9, y: 0.2 }

const TONE: Record<Plate['state'], ShadeName> = {
  focus: 'stack',
  held: 'macro',
  ok: 'micro',
  cost: 'webapi',
  idle: 'neutral',
}
const lift = { x: 0, y: 0, z: 1 }

export function Scene({ step }: { step: Step }) {
  const { prompt, options, draws } = step
  const rejected = prompt.some((p) => p.state === 'cost')
  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Prompt: ${prompt.map((p) => p.label).join(', ')}. Options: ${options
        .map((o) => o.label)
        .join(', ')}. Draws: ${draws.map((d) => d.label).join(' ') || 'none yet'}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={PROMPT.x} y={PROMPT.y} w={3.2} d={3} tone="macro" label="prompt" active={prompt.some((p) => p.state === 'focus')} />
      <IsoPad x={OPTS.x} y={OPTS.y} w={3.2} d={4.2} tone="stack" label="next word" active={options.some((o) => o.state === 'focus')} />
      <IsoPad x={DRAWS.x} y={DRAWS.y} w={3.6} d={4} tone="micro" label={`draws: ${draws.length}`} active={draws.length > 0} />

      {rejected && <IsoRing cx={PROMPT.x + 1.6} cy={PROMPT.y + 1.6} r={1.1} spinning={false} tone="alert" />}

      {/* Back to front: the draws, the bars (tallest at the back), then the prompt. */}
      <AnimatePresence mode="popLayout">
        {draws.map((d, i) => (
          <IsoBlock
            key={d.id}
            at={{ x: DRAWS.x + 0.2 + (i % 2) * 1.65, y: DRAWS.y + 0.3 + Math.floor(i / 2) * 0.85, z: 0 }}
            w={1.5}
            d={0.65}
            h={d.state === 'cost' ? 0.3 : 0.2}
            tone={TONE[d.state]}
            label={d.label}
            labelOn="top"
            active={d.state === 'focus'}
            enterFrom={{ x: -3.8, y: 2.6, z: 0.6 }}
            exitTo={lift}
          />
        ))}
      </AnimatePresence>

      {options.map((o, i) => (
        <IsoBlock
          key={o.id}
          at={{ x: OPTS.x + 0.2, y: OPTS.y + 0.4 + i * 1.3, z: 0 }}
          w={2.8}
          d={0.9}
          h={0.15 + o.p * 2.2}
          tone={TONE[o.state]}
          label={o.label}
          labelOn="top"
          active={o.state === 'focus'}
        />
      ))}

      <AnimatePresence mode="popLayout">
        {prompt.map((p, i) => (
          <IsoBlock
            key={p.id}
            at={{ x: PROMPT.x + 0.2, y: PROMPT.y + 0.4 + i * 1.1, z: 0 }}
            w={2.8}
            d={0.8}
            h={0.2}
            tone={TONE[p.state]}
            label={p.label}
            labelOn="top"
            active={p.state === 'focus'}
            enterFrom={{ x: 0, y: 1, z: 0.6 }}
            exitTo={lift}
          />
        ))}
      </AnimatePresence>
    </svg>
  )
}
