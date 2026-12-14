import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, IsoRing, viewBoxFor, type ShadeName } from '../../../iso'
import type { Plate, Step } from './steps'

/*
 * Floor plan (world units), 12 × 10. Three pads step (+3.8, −2.6) so they read nearly level on screen: the prompt your
 * code builds on the left, how the model reads it (instructions vs data) in the middle, what comes back on the right.
 *
 *   prompt   x 0.3..3.5   y 5.4..9.8   one plate per part: role, format, example, the review
 *   reads    x 4.1..7.7   y 2.8..6.4   up to three plates: the rules, the data, an instruction found in the data
 *   output   x 8.1..11.7  y 0.2..4.6   one plate per review (or per test score)
 */
const COLS = 12
const ROWS = 10
const PROMPT = { x: 0.3, y: 5.4 }
const READS = { x: 4.1, y: 2.8 }
const OUTPUT = { x: 8.1, y: 0.2 }
const ROW = 0.95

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
  const { prompt, reads, output } = step
  const injected = reads.findIndex((r) => r.state === 'bad')
  const names = (ps: Plate[]) => ps.map((p) => p.label).join(', ') || 'none'
  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Prompt: ${names(prompt)}. The model reads: ${names(reads)}. Output: ${names(output)}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={PROMPT.x} y={PROMPT.y} w={3.2} d={4.4} tone="macro" label="prompt" active={prompt.some((p) => p.state === 'focus')} />
      <IsoPad x={READS.x} y={READS.y} w={3.6} d={3.6} tone="stack" label="model reads" active={reads.some((r) => r.state === 'focus')} />
      <IsoPad x={OUTPUT.x} y={OUTPUT.y} w={3.6} d={4.4} tone="micro" label="output" active={output.length > 0} />

      {/* Back to front: the output, what the model reads, then the prompt. A ring marks an instruction from the data. */}
      <AnimatePresence mode="popLayout">
        {output.map((o, i) => (
          <IsoBlock
            key={o.id}
            at={{ x: OUTPUT.x + 0.2, y: OUTPUT.y + 0.4 + i * ROW, z: 0 }}
            w={3.2}
            d={0.75}
            h={o.state === 'bad' ? 0.3 : 0.2}
            tone={TONE[o.state]}
            label={o.label}
            labelOn="top"
            active={o.state === 'focus'}
            enterFrom={fromLeft}
            exitTo={lift}
          />
        ))}
      </AnimatePresence>

      {injected >= 0 && (
        <IsoRing cx={READS.x + 1.8} cy={READS.y + 0.78 + injected * ROW} r={1.9} spinning={false} tone="alert" />
      )}
      <AnimatePresence mode="popLayout">
        {reads.map((r, i) => (
          <IsoBlock
            key={r.id}
            at={{ x: READS.x + 0.2, y: READS.y + 0.4 + i * ROW, z: 0 }}
            w={3.2}
            d={0.75}
            h={0.25}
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
        {prompt.map((p, i) => (
          <IsoBlock
            key={p.id}
            at={{ x: PROMPT.x + 0.2, y: PROMPT.y + 0.4 + i * ROW, z: 0 }}
            w={2.8}
            d={0.75}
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
