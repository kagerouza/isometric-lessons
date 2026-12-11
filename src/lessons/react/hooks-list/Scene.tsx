import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoLink, shades, viewBoxFor, type ShadeName } from '../../../iso'
import type { Step, Tone } from './steps'

/*
 * Floor plan (world units). Left column: Profile's fiber at the back and its hook list below it,
 * one thin plate per slot, linked fiber → slot 0 → slot 1 → … Right column: the hook calls of
 * the render in progress, each beside the slot it reads, so a mismatch sits side by side.
 *
 *   fiber      x 0.4–3.6   y 0.4–1.8         block 3.2 × 1.4
 *   slot k     x 0.4–3.6   y 2.7 + 1.65·k    plate 3.2 × 1.2, label on top   (k = 0..4)
 *   call k     x 4.2–7.2   same y as slot k  plate 3 × 1.2, label on top
 */
const COLS = 8
const ROWS = 11
const FIBER = { x: 0.4, y: 0.4, w: 3.2, d: 1.4, h: 0.7 }
const SLOT = { w: 3.2, d: 1.2, h: 0.35 }
const CALL = { w: 3, d: 1.2, h: 0.25 }
const SLOT_X = 0.4
const CALL_X = 4.2
const slotY = (k: number) => 2.7 + 1.65 * k

const toneOf: Record<Tone, ShadeName> = {
  idle: 'neutral',
  render: 'stack',
  done: 'macro',
  read: 'micro',
  bad: 'webapi',
}

const slotCentre = (k: number) => ({ x: SLOT_X + SLOT.w / 2, y: slotY(k) + SLOT.d / 2, z: 0 })

export function Scene({ step }: { step: Step }) {
  const { fiber, slots, calls } = step

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Profile fiber: ${fiber ?? 'none'}. Hook list: ${slots.map((s) => `${s.label} (${s.tone})`).join(', ') || 'empty'}. Calls this render: ${
        calls.map((c) => `${c.label} reads slot ${c.slot} (${c.tone})`).join(', ') || 'none'
      }.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />

      {/* The list's links, drawn first so the plates cover their ends. */}
      <AnimatePresence>
        {slots.map((s, k) => (
          <IsoLink
            key={`link-${k}`}
            from={k === 0 ? { x: FIBER.x + FIBER.w / 2, y: FIBER.y + FIBER.d / 2, z: 0 } : slotCentre(k - 1)}
            to={slotCentre(k)}
            color={s.tone === 'bad' ? shades.webapi.left : shades.neutral.edge}
          />
        ))}
      </AnimatePresence>

      <AnimatePresence>
        {fiber && (
          <IsoBlock
            key="fiber"
            at={{ x: FIBER.x, y: FIBER.y, z: 0 }}
            w={FIBER.w}
            d={FIBER.d}
            h={FIBER.h}
            tone={toneOf[fiber]}
            label="Profile fiber"
            active={fiber === 'render'}
            enterFrom={{ x: 0, y: 0, z: 2 }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {slots.map((s, k) => (
          <IsoBlock
            key={`slot-${k}`}
            at={{ x: SLOT_X, y: slotY(k), z: 0 }}
            {...SLOT}
            tone={toneOf[s.tone]}
            label={s.label}
            labelOn="top"
            active={s.tone === 'render' || s.tone === 'bad'}
            enterFrom={{ x: 0, y: -1, z: 1.5 }}
          />
        ))}
      </AnimatePresence>

      <AnimatePresence>
        {calls.map((c) => (
          <IsoBlock
            key={`call-${c.id}`}
            at={{ x: CALL_X, y: slotY(c.slot), z: 0 }}
            {...CALL}
            tone={toneOf[c.tone]}
            label={`${c.label}()`}
            labelOn="top"
            active={c.tone === 'bad'}
            enterFrom={{ x: 1.5, y: 0, z: 1 }}
            exitTo={{ x: 1.5, y: 0, z: 0.5 }}
          />
        ))}
      </AnimatePresence>
    </svg>
  )
}
