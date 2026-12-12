import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, viewBoxFor, type ShadeName } from '../../../iso'
import type { PartId, Step } from './steps'

/*
 * Floor plan (world units), 10 × 10. The page on the left seen from above, the margin arithmetic on the right.
 *
 *   page        x 0.2..5.0,  y 0.2..9.6   page px map to y = 0.4 + px / 20, so the top of the page is at the
 *                                          back and each block sits further forward than the one above it
 *     boxes     x 0.6..4.6                a, b, box (h 0.12); kid inside box at x 3.0..4.4, one level up
 *     margins   left half x 0.6..2.6 for a's margin-bottom, right half x 2.6..4.6 for b's margin-top, so two
 *               adjoining margins sit side by side in the same strip of page and their overlap is visible
 *   margins     x 5.4..9.8,  y 0.2..9.6   up to three rows of plates: the margins in play, then the result
 *
 * Nothing rises above 0.5, so no plate hides a label. Margins are thin (h 0.03); boxes are thicker plates.
 */
const COLS = 10
const ROWS = 10
const Y = (px: number) => 0.4 + px / 20
const BOX_H = 0.12

interface Part {
  id: PartId
  x: number
  w: number
  top: number
  bottom: number
  z: number
  h: number
  label: string
}

export function Scene({ step }: { step: Step }) {
  const { bTop, bMt, box, kidTop, tones, calc } = step
  const tone = (id: PartId): ShadeName => tones[id] ?? (id === 'box' && box.bfc ? 'macro' : 'neutral')
  const kidMtInside = kidTop - 24 >= box.top

  // Back layer first (margins on the floor), then boxes, then whatever sits on top of a box.
  const parts: Part[] = [
    { id: 'a-mb', x: 0.6, w: 2, top: 40, bottom: 70, z: 0, h: 0.03, label: 'mb 30' },
    ...(bMt > 0 ? [{ id: 'b-mt' as const, x: 2.6, w: 2, top: bTop - bMt, bottom: bTop, z: 0, h: 0.03, label: `mt ${bMt}` }] : []),
    ...(kidMtInside ? [] : [{ id: 'kid-mt' as const, x: 3.0, w: 1.4, top: kidTop - 24, bottom: kidTop, z: 0, h: 0.03, label: 'mt 24' }]),
    { id: 'a', x: 0.6, w: 4, top: 0, bottom: 40, z: 0, h: BOX_H, label: 'a' },
    { id: 'b', x: 0.6, w: 4, top: bTop, bottom: bTop + 40, z: 0, h: BOX_H, label: 'b' },
    { id: 'box', x: 0.6, w: 4, top: box.top, bottom: box.bottom, z: 0, h: BOX_H, label: box.bfc ? 'box · BFC' : 'box' },
    ...(bMt < 0 ? [{ id: 'b-mt' as const, x: 2.6, w: 2, top: bTop, bottom: bTop - bMt, z: BOX_H, h: 0.03, label: `mt ${bMt}` }] : []),
    ...(kidMtInside ? [{ id: 'kid-mt' as const, x: 3.0, w: 1.4, top: kidTop - 24, bottom: kidTop, z: BOX_H, h: 0.03, label: 'mt 24' }] : []),
    { id: 'kid', x: 3.0, w: 1.4, top: kidTop, bottom: kidTop + 40, z: BOX_H, h: BOX_H, label: 'kid' },
  ]

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.4)}
      className="h-auto w-full"
      role="img"
      aria-label={`b starts at ${bTop} px, box at ${box.top} px, kid at ${kidTop} px. ${calc.map((r) => r.label).join(', ')}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={0.2} y={0.2} w={4.8} d={9.4} tone="neutral" label="page" />
      <IsoPad x={5.4} y={0.2} w={4.4} d={9.4} tone="macro" label="margins" />

      {parts.map((p) => (
        <IsoBlock
          key={`page-${p.id}`}
          at={{ x: p.x, y: Y(p.top), z: p.z }}
          w={p.w}
          d={(p.bottom - p.top) / 20}
          h={p.h}
          tone={tone(p.id)}
          label={p.label}
          labelOn="top"
          active={tones[p.id] === 'stack'}
        />
      ))}

      <AnimatePresence>
        {calc.map((r, i) => (
        <IsoBlock
          key={`calc-${r.id}`}
          at={{ x: 5.5, y: 0.8 + i * 2.6, z: 0 }}
          w={4.2}
          d={1.8}
          h={0.2}
          tone={r.tone}
          label={r.label}
          labelOn="top"
          enterFrom={{ x: 0, y: 0, z: 1 }}
          exitTo={{ x: 0, y: 0, z: 1 }}
        />
      ))}
      </AnimatePresence>
    </svg>
  )
}
