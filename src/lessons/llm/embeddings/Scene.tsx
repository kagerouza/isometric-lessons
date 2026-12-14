import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, IsoRing, viewBoxFor, type ShadeName } from '../../../iso'
import type { Plate, Step } from './steps'

/*
 * Floor plan (world units), 12 × 9. Three pads step (+3.8, −2.6) so they read nearly level on screen: your code's text
 * and its vector on the left, the embedding model and the comparison in the middle, the stored articles on the right.
 *
 *   query    x 0.3..3.5   y 5.4..8.4   the text, then its vector
 *   model    x 4.1..7.7   y 2.8..6.2   which model, and what it is doing (embed, keyword match, cosine)
 *   docs     x 8.1..11.7  y 0.2..5.2   one plate per article: its vector, or its score once ranked (best first)
 */
const COLS = 12
const ROWS = 9
const QUERY = { x: 0.3, y: 5.4 }
const MODEL = { x: 4.1, y: 2.8 }
const DOCS = { x: 8.1, y: 0.2 }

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
  const { query, model, docs, alert } = step
  const docAt = (i: number) => ({ x: DOCS.x + 0.1, y: DOCS.y + 0.4 + i * 1.1, z: 0 })
  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Query: ${query.map((q) => q.label).join(', ') || 'none'}. Model: ${
        model.map((m) => m.label).join(', ') || 'none'
      }. Articles: ${docs.map((d) => d.label).join(', ') || 'none'}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={QUERY.x} y={QUERY.y} w={3.2} d={3} tone="macro" label="your code" active={query.some((q) => q.state === 'focus')} />
      <IsoPad x={MODEL.x} y={MODEL.y} w={3.6} d={3.4} tone="stack" label="embedding model" active={model.some((m) => m.state === 'focus')} />
      <IsoPad x={DOCS.x} y={DOCS.y} w={3.6} d={5} tone="micro" label="stored articles" active={docs.some((d) => d.state === 'ok')} />

      {/* Rings before plates, back to front: the articles, the model, then the query. */}
      {alert && <IsoRing cx={DOCS.x + 1.8} cy={DOCS.y + 0.8} r={1.9} spinning={false} tone="alert" />}
      <AnimatePresence mode="popLayout">
        {docs.map((d, i) => (
          <IsoBlock
            key={d.id}
            at={docAt(i)}
            w={3.4}
            d={0.8}
            h={d.state === 'ok' || d.state === 'cost' ? 0.35 : 0.2}
            tone={TONE[d.state]}
            label={d.label}
            labelOn="top"
            active={d.state === 'focus'}
            enterFrom={fromLeft}
            exitTo={lift}
          />
        ))}
      </AnimatePresence>

      <AnimatePresence mode="popLayout">
        {model.map((m, i) => (
          <IsoBlock
            key={m.id}
            at={{ x: MODEL.x + 0.2, y: MODEL.y + 0.5 + i * 1.3, z: 0 }}
            w={3.2}
            d={0.9}
            h={0.25}
            tone={TONE[m.state]}
            label={m.label}
            labelOn="top"
            active={m.state === 'focus'}
            enterFrom={{ x: 0, y: 1, z: 0.6 }}
            exitTo={lift}
          />
        ))}
      </AnimatePresence>

      <AnimatePresence mode="popLayout">
        {query.map((q, i) => (
          <IsoBlock
            key={q.id}
            at={{ x: QUERY.x + 0.2, y: QUERY.y + 0.4 + i * 1.2, z: 0 }}
            w={2.8}
            d={0.8}
            h={0.2}
            tone={TONE[q.state]}
            label={q.label}
            labelOn="top"
            active={q.state === 'focus'}
            enterFrom={{ x: 0, y: 1, z: 0.6 }}
            exitTo={lift}
          />
        ))}
      </AnimatePresence>
    </svg>
  )
}
