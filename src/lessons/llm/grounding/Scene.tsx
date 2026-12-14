import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, IsoRing, viewBoxFor, type ShadeName } from '../../../iso'
import type { Plate, Step } from './steps'

/*
 * Floor plan (world units), 12 × 9. Three pads step (+3.8, −2.6) so they read nearly level on screen: what the prompt
 * contains on the left, what the model has to go on in the middle, the answer and the grounding check on the right.
 *
 *   prompt   x 0.3..3.5   y 5.4..8.4   the question, the document, the rule
 *   model    x 4.1..7.7   y 2.8..5.8   the doc's sentences, or only the template it falls back to
 *   answer   x 7.9..11.5  y 0.2..3.2   the answer, then the check
 */
const COLS = 12
const ROWS = 9
const PROMPT = { x: 0.3, y: 5.4 }
const MODEL = { x: 4.1, y: 2.8 }
const ANSWER = { x: 7.9, y: 0.2 }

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
  const { prompt, model, answer } = step
  const flagged = answer.some((a) => a.id === 'a-check' && a.state === 'cost')
  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Prompt: ${prompt.map((p) => p.label).join(', ')}. Model has: ${
        model.map((m) => `${m.label} (${m.state})`).join(', ') || 'nothing yet'
      }. Answer: ${answer.map((a) => a.label).join(', ') || 'none yet'}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={PROMPT.x} y={PROMPT.y} w={3.2} d={3} tone="macro" label="prompt" active={prompt.some((p) => p.state === 'focus')} />
      <IsoPad x={MODEL.x} y={MODEL.y} w={3.6} d={3} tone="stack" label="model sees" active={model.length > 0} />
      <IsoPad x={ANSWER.x} y={ANSWER.y} w={3.6} d={3} tone="micro" label="answer" active={answer.length > 0} />

      {flagged && <IsoRing cx={ANSWER.x + 1.8} cy={ANSWER.y + 1.2} r={1.5} spinning={false} tone="alert" />}

      {/* Back to front: the answer, what the model has, then the prompt. */}
      <AnimatePresence mode="popLayout">
        {answer.map((a, i) => (
          <IsoBlock
            key={a.id}
            at={{ x: ANSWER.x + 0.2, y: ANSWER.y + 0.4 + i * 1.1, z: 0 }}
            w={3.2}
            d={0.8}
            h={a.state === 'cost' ? 0.3 : 0.2}
            tone={TONE[a.state]}
            label={a.label}
            labelOn="top"
            active={a.state === 'focus'}
            enterFrom={fromLeft}
            exitTo={lift}
          />
        ))}
      </AnimatePresence>

      <AnimatePresence mode="popLayout">
        {model.map((m, i) => (
          <IsoBlock
            key={m.id}
            at={{ x: MODEL.x + 0.2, y: MODEL.y + 0.3 + i * 0.9, z: 0 }}
            w={3.2}
            d={0.65}
            h={m.state === 'cost' ? 0.3 : 0.2}
            tone={TONE[m.state]}
            label={m.label}
            labelOn="top"
            active={m.state === 'focus'}
            enterFrom={fromLeft}
            exitTo={lift}
          />
        ))}
      </AnimatePresence>

      <AnimatePresence mode="popLayout">
        {prompt.map((p, i) => (
          <IsoBlock
            key={p.id}
            at={{ x: PROMPT.x + 0.2, y: PROMPT.y + 0.3 + i * 0.9, z: 0 }}
            w={2.8}
            d={0.65}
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
