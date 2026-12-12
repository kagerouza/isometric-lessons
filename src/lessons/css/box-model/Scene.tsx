import { AnimatePresence, motion } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, viewBoxFor, type ShadeName } from '../../../iso'
import { VALUES, type BoxId, type BoxState, type Layer, type MeasureId, type Step } from './steps'

/*
 * Floor plan (world units), 11 × 8. Two boxes on the left, each drawn as a stepped stack seen from above:
 * border at the bottom, padding on it, content on top, so every layer's front face shows its label.
 * 1 unit = 50 px for content and padding; the 5 px border is drawn 0.2 wide so it can be seen.
 *
 *   box (content-box)  x 0.4..5.6,  y 0.4..2.8    content x 1.0..5.0 (200 px), at the back: it rises
 *     its span bar     y 2.95..3.45               what width / the current measurement reaches
 *   box bb             x 0.4..4.4,  y 4.6..7.0    border-box: the whole stack is 4.0 wide (200 px)
 *     its span bar     y 7.15..7.65
 *   margin             a dashed pad 0.2 outside each border edge
 *   measurements       x 6.4..10.8, y 0.2..2.8 (box) and 4.4..7.0 (box bb): one plate per logged value
 *
 * Layer heights are 0.4 (a 13 px face, enough for an 11.5 px front label). Content labels need ~12 chars
 * (the border-box content is 2.8 wide); bar and measurement labels sit on the top face, ≤ 16 chars on ≥ 3.6.
 */
const COLS = 11
const ROWS = 8
const LH = 0.4
const BW = 0.2
const PW = 0.4
const CW = 4.0
const CD = 1.2

const ORIGIN: Record<BoxId, { x: number; y: number }> = { a: { x: 0.4, y: 0.4 }, b: { x: 0.4, y: 4.6 } }
const PANEL: Record<BoxId, { y: number; label: string }> = { a: { y: 0.2, label: 'box' }, b: { y: 4.4, label: 'box bb' } }
const MEASURES: MeasureId[] = ['css', 'offset', 'client', 'rect']

interface Rect {
  x: number
  y: number
  w: number
  d: number
}

/** The border, padding and content rects of one box, on the floor. */
function rects(id: BoxId, s: BoxState): Record<Layer, Rect> {
  const o = ORIGIN[id]
  const bw = s.border ? BW : 0
  const pw = s.padding ? PW : 0
  // content-box: the content keeps its place and size, the rest grows around it.
  // border-box: the border box is 200 px (4.0) from the origin, and the content gets what is left.
  const content: Rect = s.borderBox
    ? { x: o.x + bw + pw, y: o.y + BW + PW, w: CW - 2 * (bw + pw), d: CD }
    : { x: o.x + BW + PW, y: o.y + BW + PW, w: CW, d: CD }
  const grow = (r: Rect, by: number): Rect => ({ x: r.x - by, y: r.y - by, w: r.w + 2 * by, d: r.d + 2 * by })
  const padding = grow(content, pw)
  return { content, padding, border: grow(padding, bw) }
}

const TONE: Record<Layer, ShadeName> = { border: 'neutral', padding: 'macro', content: 'micro' }

export function Scene({ step }: { step: Step }) {
  const boxes: BoxId[] = ['a', 'b']
  /** Real px, not world units: the border is drawn wider than to scale. */
  const label = (layer: Layer, s: BoxState) =>
    layer === 'border'
      ? 'border 5'
      : layer === 'padding'
        ? 'padding 20'
        : `content ${s.borderBox ? 200 - 2 * ((s.border ? 5 : 0) + (s.padding ? 20 : 0)) : 200}`

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 1.6)}
      className="h-auto w-full"
      role="img"
      aria-label={boxes
        .map((id) => {
          const bar = step.bars[id]
          return `${PANEL[id].label}: ${step[id].borderBox ? 'border-box' : 'content-box'}${bar ? `, ${bar.label} spans the ${bar.edge} box` : ''}`
        })
        .join('. ')}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      {boxes.map((id) => (
        <IsoPad key={`panel-${id}`} x={6.4} y={PANEL[id].y} w={4.4} d={2.6} tone="neutral" label={PANEL[id].label} />
      ))}

      {boxes.map((id) => {
        const s = step[id]
        const r = rects(id, s)
        const layers: Layer[] = [...(s.border ? ['border' as const] : []), ...(s.padding ? ['padding' as const] : []), 'content']
        const bar = step.bars[id]
        const span = bar ? r[bar.edge] : undefined
        const o = ORIGIN[id]
        return (
          <g key={`box-${id}`}>
            <AnimatePresence>
              {s.margin && (
                <motion.g key={`margin-${id}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <IsoPad x={r.border.x - 0.2} y={r.border.y - 0.2} w={r.border.w + 0.4} d={r.border.d + 0.4} tone="neutral" />
                </motion.g>
              )}
            </AnimatePresence>
            <AnimatePresence>
              {layers.map((layer, i) => (
                <IsoBlock
                  key={`${id}-${layer}`}
                  at={{ x: r[layer].x, y: r[layer].y, z: i * LH }}
                  w={r[layer].w}
                  d={r[layer].d}
                  h={LH}
                  tone={TONE[layer]}
                  label={label(layer, s)}
                  active={step.focus === id && layer === 'content'}
                />
              ))}
            </AnimatePresence>
            <AnimatePresence>
              {span && bar && (
                <IsoBlock
                  key={`bar-${id}`}
                  at={{ x: span.x, y: o.y + 2.55, z: 0 }}
                  w={span.w}
                  d={0.5}
                  h={0.08}
                  tone="stack"
                  label={bar.label}
                  labelOn="top"
                  enterFrom={{ x: 0, y: -0.6, z: 0.6 }}
                  exitTo={{ x: 0, y: 0.4, z: 0.4 }}
                />
              )}
            </AnimatePresence>
          </g>
        )
      })}

      <AnimatePresence>
        {boxes.flatMap((id) =>
          step.logged[id].map((m) => (
            <IsoBlock
              key={`log-${id}-${m}`}
              at={{ x: 6.6, y: PANEL[id].y + 0.1 + MEASURES.indexOf(m) * 0.62, z: 0 }}
              w={4}
              d={0.55}
              h={0.15}
              tone={step.now?.box === id && step.now.id === m ? 'stack' : 'neutral'}
              label={VALUES[id][m]}
              labelOn="top"
              enterFrom={{ x: -2, y: 0, z: 1 }}
            />
          )),
        )}
      </AnimatePresence>
    </svg>
  )
}
