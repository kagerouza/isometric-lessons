import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, IsoRing, viewBoxFor } from '../../../iso'
import type { Item, Step } from './steps'

/*
 * Floor plan (world units), 12 × 9. Three pads step (+3.8, −2.6) so they read nearly level on screen (the Security
 * course layout): attacker on the left, hash function in the middle, leaked table on the right. Items on a pad stack
 * back to front, one row each (0.85 apart); a block (h ≥ 0.45) is something held, a plate a fact or a state. Only
 * the back row may stand tall: a taller row in front would cover the label of the row behind it.
 *
 *   attacker  x 0.3..3.5   y 5.4..8.4   up to 3 rows, labels ≤ 13 characters
 *   hash function  x 4.1..7.7   y 2.8..7.6   up to 5 rows, labels ≤ 15 characters
 *   leaked table  x 8.1..11.7  y 0.2..4.4   up to 4 rows, labels ≤ 15 characters
 */
const COLS = 12
const ROWS = 9
const PADS = {
  left: { x: 0.3, y: 5.4, w: 3.2, d: 3, label: 'attacker', tone: 'stack' },
  mid: { x: 4.1, y: 2.8, w: 3.6, d: 4.8, label: 'hash function', tone: 'macro' },
  right: { x: 8.1, y: 0.2, w: 3.6, d: 4.2, label: 'leaked table', tone: 'micro' },
} as const
type Side = keyof typeof PADS

/** Where a new item flies in from: the neighbouring pad it came from. */
const FROM: Record<Side, { x: number; y: number; z: number }> = {
  left: { x: -2, y: 0, z: 1 },
  mid: { x: -3.8, y: 2.6, z: 0.6 },
  right: { x: -3.8, y: 2.6, z: 0.6 },
}

export function Scene({ step }: { step: Step }) {
  const describe = (side: Side) =>
    `${PADS[side].label}: ${step[side].length ? step[side].map((i) => i.label).join(', ') : 'empty'}`
  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.2)}
      className="h-auto w-full"
      role="img"
      aria-label={`${describe('left')}. ${describe('mid')}. ${describe('right')}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      {(['left', 'mid', 'right'] as const).map((s) => (
        <IsoPad
          key={s}
          x={PADS[s].x}
          y={PADS[s].y}
          w={PADS[s].w}
          d={PADS[s].d}
          tone={PADS[s].tone}
          label={PADS[s].label}
          active={step[s].length > 0}
        />
      ))}
      {/* Back to front: the right pad sits furthest back, the left pad furthest forward. */}
      <PadItems side="right" items={step.right} />
      <PadItems side="mid" items={step.mid} />
      <PadItems side="left" items={step.left} />
    </svg>
  )
}

function PadItems({ side, items }: { side: Side; items: Item[] }) {
  const p = PADS[side]
  const w = p.w - 0.4
  const rowY = (i: number) => p.y + 0.3 + i * 0.85
  return (
    <g>
      {items.map((it, i) =>
        it.ring ? (
          <IsoRing key={`ring-${it.id}`} cx={p.x + p.w / 2} cy={rowY(i) + 0.35} r={1.3} spinning={false} tone="alert" />
        ) : null,
      )}
      <AnimatePresence>
        {items.map((it, i) => (
          <IsoBlock
            key={`${side}-${it.id}`}
            at={{ x: p.x + 0.2, y: rowY(i), z: 0 }}
            w={w}
            d={0.7}
            h={i === 0 ? (it.h ?? 0.25) : Math.min(it.h ?? 0.25, 0.25)}
            tone={it.tone}
            label={it.label}
            labelOn="top"
            active={it.active}
            enterFrom={FROM[side]}
            exitTo={{ x: 0, y: 0, z: 1 }}
          />
        ))}
      </AnimatePresence>
    </g>
  )
}
