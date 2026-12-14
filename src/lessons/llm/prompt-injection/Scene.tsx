import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, IsoRing, viewBoxFor, type ShadeName } from '../../../iso'
import type { Plate, Step } from './steps'

/*
 * Floor plan (world units), 12 × 10. Three pads step (+3.8, −2.6) so they read nearly level on screen: the context your
 * code builds on the left, the model call in the middle (its tools, then what it asks for), and what it touches on the
 * right (the outbox, the guards, the summary).
 *
 *   prompt   x 0.3..3.5   y 5.2..9.4   one plate per line of context, up to 5
 *   model    x 4.1..7.3   y 2.6..6.8   the tools offered, then the block the model answers with
 *   result   x 7.9..11.1  y 0.0..4.2   sent messages first, then guards and the summary, up to 4
 */
const COLS = 12
const ROWS = 10
const PROMPT = { x: 0.3, y: 5.2 }
const MODEL = { x: 4.1, y: 2.6 }
const RESULT = { x: 7.9, y: 0 }
const W = 3.2
const D = 4.2

const TONE: Record<Plate['state'], ShadeName> = {
  focus: 'stack',
  held: 'macro',
  ok: 'micro',
  cost: 'webapi',
  idle: 'neutral',
}
const fromLeft = { x: -3.8, y: 2.6, z: 0.6 }
const lift = { x: 0, y: 0, z: 1 }

function Plates({ plates, at, enterFrom }: { plates: Plate[]; at: { x: number; y: number }; enterFrom: typeof lift }) {
  return (
    <AnimatePresence mode="popLayout">
      {plates.map((pl, i) => (
        <IsoBlock
          key={pl.id}
          at={{ x: at.x + 0.2, y: at.y + 0.3 + i * 0.8, z: 0 }}
          w={2.8}
          d={0.65}
          h={pl.state === 'cost' ? 0.3 : 0.2}
          tone={TONE[pl.state]}
          label={pl.label}
          labelOn="top"
          active={pl.state === 'focus'}
          enterFrom={enterFrom}
          exitTo={lift}
        />
      ))}
    </AnimatePresence>
  )
}

export function Scene({ step }: { step: Step }) {
  const { prompt, model, result } = step
  const sent = result.filter((r) => r.id.startsWith('r-o')).length
  const leakedNow = sent > 0 && result[result.length - 1].id.startsWith('r-o')
  const list = (ps: Plate[]) => ps.map((x) => x.label).join(', ') || 'none'
  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Prompt lines: ${list(prompt)}. Model: ${list(model)}. Result: ${list(result)}. Outbox: ${sent}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={PROMPT.x} y={PROMPT.y} w={W} d={D} tone="macro" label="prompt" active={prompt.some((x) => x.state === 'focus')} />
      <IsoPad x={MODEL.x} y={MODEL.y} w={W} d={D} tone="stack" label="model call" active={model.some((x) => x.state === 'focus')} />
      <IsoPad x={RESULT.x} y={RESULT.y} w={W} d={D} tone="micro" label={`outbox: ${sent}`} active={result.length > 0} />

      {/* Back to front: the result pad, the model, then the prompt. Rings before plates so they never cover a label. */}
      {leakedNow && <IsoRing cx={RESULT.x + W / 2} cy={RESULT.y + 0.6 + (sent - 1) * 0.8} r={1.6} spinning={false} tone="alert" />}
      <Plates plates={result} at={RESULT} enterFrom={fromLeft} />
      <Plates plates={model} at={MODEL} enterFrom={fromLeft} />
      <Plates plates={prompt} at={PROMPT} enterFrom={{ x: 0, y: 1, z: 0.6 }} />
    </svg>
  )
}
