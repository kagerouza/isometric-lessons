import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoLink, IsoPad, IsoRing, shades, viewBoxFor, type ShadeName } from '../../../iso'
import type { Row, Step } from './steps'

/*
 * Floor plan (world units), 12 × 8. The DOM on the left, the accessibility tree on the right, one row per element
 * (y = 0.5 + i × 0.88), so each element sits level with the node the browser builds for it. Tab-order badges sit at
 * the right end of the rows.
 *
 *   DOM pad          x 0.3..4.6,  y 0.2..7.7
 *     element plates x 0.5..4.3   (w 3.8, d 0.66)
 *   a11y tree pad    x 5.2..11.8, y 0.2..7.7
 *     node plates    x 5.4..9.8   (w 4.4, d 0.66)
 *     Tab badges     x 10.0..11.6 (w 1.6)
 */
const COLS = 12
const ROWS = 8
const PLATE = { d: 0.66, h: 0.22 }

const ROW: { id: Row; dom: string; ax: string; focusable: boolean; tab?: number }[] = [
  { id: 'div', dom: 'div · Save', ax: 'generic ""', focusable: false },
  { id: 'save', dom: 'button · Save', ax: 'button "Save"', focusable: true, tab: 2 },
  { id: 'close', dom: 'button · ×', ax: 'button "Close"', focusable: true, tab: 3 },
  { id: 'input', dom: 'input#q', ax: 'textbox "Search"', focusable: true, tab: 4 },
  { id: 'img', dom: 'img alt', ax: 'img "Logo"', focusable: false },
  { id: 'h2', dom: 'h2#t · Cart', ax: 'heading "Cart"', focusable: false },
  { id: 'ul', dom: 'ul labelledby', ax: 'list "Cart"', focusable: false },
  { id: 'link', dom: 'a · tabindex 2', ax: 'link "Help"', focusable: true, tab: 1 },
]
const yOf = (i: number) => 0.5 + i * 0.88

export function Scene({ step }: { step: Step }) {
  const { shown, focus, tab, fail } = step
  const axTone = (r: (typeof ROW)[number]): ShadeName =>
    focus.includes(r.id) ? 'stack' : r.id === 'div' ? 'webapi' : r.focusable ? 'micro' : 'macro'
  const visible = ROW.slice(0, shown)

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.4)}
      className="h-auto w-full"
      role="img"
      aria-label={`DOM with ${ROW.length} elements; accessibility tree nodes so far: ${
        visible.map((r) => r.ax).join(', ') || 'none'
      }.${tab ? ' Tab order: Help, Save, Close, Search.' : ''}`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={0.3} y={0.2} w={4.3} d={7.5} tone="neutral" label="DOM" />
      <IsoPad x={5.2} y={0.2} w={6.6} d={7.5} tone="macro" label="accessibility tree" active={shown > 0} />

      {fail && <IsoRing cx={4.9} cy={yOf(0) + PLATE.d / 2} r={0.35} spinning={false} tone="alert" />}

      <AnimatePresence>
        {visible.map((r, i) => (
          <IsoLink
            key={`map-${r.id}`}
            from={{ x: 4.3, y: yOf(i) + PLATE.d / 2 }}
            to={{ x: 5.4, y: yOf(i) + PLATE.d / 2 }}
            color={focus.includes(r.id) ? shades.stack.left : shades.macro.left}
            dashed
          />
        ))}
      </AnimatePresence>

      {ROW.map((r, i) => (
        <IsoBlock
          key={`dom-${r.id}`}
          at={{ x: 0.5, y: yOf(i), z: 0 }}
          w={3.8}
          d={PLATE.d}
          h={PLATE.h}
          tone={focus.includes(r.id) ? 'stack' : 'neutral'}
          label={r.dom}
          labelOn="top"
          active={focus.includes(r.id)}
        />
      ))}

      <AnimatePresence>
        {visible.map((r, i) => (
          <IsoBlock
            key={`ax-${r.id}`}
            at={{ x: 5.4, y: yOf(i), z: 0 }}
            w={4.4}
            d={PLATE.d}
            h={PLATE.h}
            tone={axTone(r)}
            label={r.ax}
            labelOn="top"
            enterFrom={{ x: -1.5, y: 0, z: 0.6 }}
          />
        ))}
      </AnimatePresence>

      <AnimatePresence>
        {tab &&
          ROW.map((r, i) =>
            r.tab ? (
              <IsoBlock
                key={`tab-${r.id}`}
                at={{ x: 10.0, y: yOf(i), z: 0 }}
                w={1.6}
                d={PLATE.d}
                h={PLATE.h}
                tone={r.tab === 1 ? 'stack' : 'micro'}
                label={`Tab ${r.tab}`}
                labelOn="top"
                enterFrom={{ x: 0, y: 0, z: 1.2 }}
              />
            ) : null,
          )}
      </AnimatePresence>
    </svg>
  )
}
