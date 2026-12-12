import { IsoBlock, IsoGrid, IsoPad, viewBoxFor, type ShadeName } from '../../../iso'
import type { Fence, SectionState, Step } from './steps'

/*
 * Floor plan (world units), 12 × 7. The page runs along +x, top of the page at the back left:
 * 0.25 world units per 100 CSS px, so a 300 px section is 0.75 wide and the 900 px one 2.25.
 *
 *   near viewport pad  x 0.4..4.3,   y 0.6..3.2    the first 1500 px: sections 0–4 render (label at y ≈ 3.75)
 *   sections 0..11     x 0.5 + 0.75i, y 0.9..2.9   rendered sections rise (back row, so they hide nothing);
 *                                                 skipped ones lie flat as placeholders. Section 11 sits
 *                                                 0.2 further on, so its raised edge never covers 10's label
 *   main readout       x 0.5..4.0,   y 4.4..5.4    main's offsetHeight once logged
 *   contain pad        x 4.9..11.4,  y 4.25..5.75  the last section's fences (label at y ≈ 6.3)
 *     4 fence chips    x 5.1 + 1.55i, y 4.5..5.5
 */
const COLS = 12
const ROWS = 7
const X0 = 0.5
const UNIT = 0.0025 // world units per px
const SEC = { y: 0.9, d: 2.0, gap: 0.06 }
const FENCES: Fence[] = ['layout', 'style', 'paint', 'size']

const RISE: Record<SectionState, number> = { idle: 0.12, rendered: 0.3, skipped: 0.05, forced: 0.3 }
const TONE: Record<SectionState, ShadeName> = { idle: 'neutral', rendered: 'macro', skipped: 'micro', forced: 'webapi' }

export function Scene({ step }: { step: Step }) {
  const { sections, lastH, mainH, fences, near, focus } = step
  const skippedCount = sections.filter((s) => s === 'skipped').length

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 1.2)}
      className="h-auto w-full"
      role="img"
      aria-label={`${skippedCount} of 12 sections skipped. The last section takes ${lastH}px. Its containment: ${
        fences.length ? fences.join(', ') : 'none'
      }.${mainH ? ` main is ${mainH}px tall.` : ''}`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      {near && <IsoPad x={0.4} y={0.6} w={3.9} d={2.6} tone="macro" label="near viewport" active />}
      <IsoPad x={4.9} y={4.25} w={6.5} d={1.5} tone="neutral" label="contain on section 11" />

      {sections.map((state, i) => {
        const w = (i === 11 ? lastH : 300) * UNIT - SEC.gap
        const big = i === 11 && lastH === 900
        return (
          <IsoBlock
            key={`page-s${i}`}
            at={{ x: X0 + i * 0.75 + (i === 11 ? 0.2 : 0), y: SEC.y, z: 0 }}
            w={w}
            d={SEC.d}
            h={RISE[state]}
            tone={focus === i ? 'stack' : TONE[state]}
            label={big ? '11 · 900' : String(i)}
            labelOn="top"
            active={focus === i}
          />
        )
      })}

      <IsoBlock
        key="out-main"
        at={{ x: X0, y: 4.4, z: 0 }}
        w={3.5}
        d={1.0}
        h={0.16}
        tone={mainH ? 'micro' : 'neutral'}
        label={mainH ? `main · ${mainH}px` : 'main · ?'}
        labelOn="top"
      />

      {FENCES.map((f, i) => {
        const on = fences.includes(f)
        return (
          <IsoBlock
            key={`fence-${f}`}
            at={{ x: 5.1 + i * 1.55, y: 4.5, z: 0 }}
            w={1.4}
            d={1.0}
            h={on ? 0.22 : 0.08}
            tone={focus === f ? 'stack' : on ? 'macro' : 'neutral'}
            label={f}
            labelOn="top"
            active={focus === f}
          />
        )
      })}
    </svg>
  )
}
