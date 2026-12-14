import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, IsoRing, viewBoxFor, type ShadeName } from '../../../iso'
import type { Plate, Step } from './steps'

/*
 * Floor plan (world units), 12 × 9. Three pads step (+3.8, −2.6) so they read nearly level on screen: the document and
 * its chunks on the left, the chunks retrieved into the model's context in the middle, the question and answer on the
 * right. A retrieved chunk keeps its id (w-1, h-2…) and enters the context from the left.
 *
 *   chunks   x 0.3..3.5   y 5.4..8.4   up to three chunk plates
 *   context  x 4.1..7.7   y 2.8..6.2   the top-k chunks, best first
 *   answer   x 8.1..11.7  y 0.2..3.6   the question, then the answer
 */
const COLS = 12
const ROWS = 9
const CHUNKS = { x: 0.3, y: 5.4 }
const CONTEXT = { x: 4.1, y: 2.8 }
const ANSWER = { x: 8.1, y: 0.2 }

const TONE: Record<Plate['state'], ShadeName> = {
  focus: 'stack',
  held: 'macro',
  ok: 'micro',
  cost: 'webapi',
  idle: 'neutral',
}
const lift = { x: 0, y: 0, z: 1 }

const chunkAt = (i: number) => ({ x: CHUNKS.x + 0.2, y: CHUNKS.y + 0.35 + i * 0.85, z: 0 })
const contextAt = (i: number) => ({ x: CONTEXT.x + 0.2, y: CONTEXT.y + 0.5 + i * 1.3, z: 0 })
const answerAt = (i: number) => ({ x: ANSWER.x + 0.2, y: ANSWER.y + 0.5 + i * 1.3, z: 0 })

export function Scene({ step }: { step: Step }) {
  const { chunks, context, answer, ring } = step
  const ringAt = ring && { chunks: chunkAt, context: contextAt, answer: answerAt }[ring.pad](ring.row)
  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Chunks: ${chunks.map((c) => c.label).join(', ') || 'none'}. Context: ${
        context.map((c) => c.label).join(', ') || 'empty'
      }. Answer: ${answer.map((a) => a.label).join(', ') || 'none'}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={CHUNKS.x} y={CHUNKS.y} w={3.2} d={3} tone="macro" label="chunks" active={chunks.some((c) => c.state === 'focus')} />
      <IsoPad x={CONTEXT.x} y={CONTEXT.y} w={3.6} d={3.4} tone="stack" label="context (top-k)" active={context.length > 0} />
      <IsoPad x={ANSWER.x} y={ANSWER.y} w={3.6} d={3.4} tone="micro" label="answer" active={answer.length > 1} />

      {/* The ring first, then the pads' plates back to front: answer, context, chunks. */}
      {ringAt && <IsoRing cx={ringAt.x + 1.5} cy={ringAt.y + 0.4} r={1.6} spinning={false} tone="alert" />}
      <AnimatePresence mode="popLayout">
        {answer.map((a, i) => (
          <IsoBlock
            key={a.id}
            at={answerAt(i)}
            w={3.2}
            d={0.9}
            h={i > 0 ? 0.35 : 0.2}
            tone={TONE[a.state]}
            label={a.label}
            labelOn="top"
            active={a.state === 'focus'}
            enterFrom={{ x: -3.8, y: 2.6, z: 0.6 }}
            exitTo={lift}
          />
        ))}
      </AnimatePresence>

      <AnimatePresence mode="popLayout">
        {context.map((c, i) => (
          <IsoBlock
            key={c.id}
            at={contextAt(i)}
            w={3.2}
            d={0.9}
            h={0.25}
            tone={TONE[c.state]}
            label={c.label}
            labelOn="top"
            active={c.state === 'focus'}
            enterFrom={{ x: -3.8, y: 2.6, z: 0.6 }}
            exitTo={lift}
          />
        ))}
      </AnimatePresence>

      <AnimatePresence mode="popLayout">
        {chunks.map((c, i) => (
          <IsoBlock
            key={c.id}
            at={chunkAt(i)}
            w={2.8}
            d={0.7}
            h={0.2}
            tone={TONE[c.state]}
            label={c.label}
            labelOn="top"
            active={c.state === 'focus'}
            enterFrom={{ x: 0, y: 1, z: 0.6 }}
            exitTo={lift}
          />
        ))}
      </AnimatePresence>
    </svg>
  )
}
