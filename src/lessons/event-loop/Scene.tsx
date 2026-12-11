import { AnimatePresence } from 'motion/react'
import { IsoArrow, IsoBlock, IsoGrid, IsoPad, IsoRing, shades, viewBoxFor, type Point3 } from '../../iso'
import type { Step, Zone } from './steps'

/*
 * Floor plan (world units, 1 = one tile):
 *
 *   stack pad   x 0..3,  y 0..3      web APIs pad  x 4..6.6, y 0..3   loop ring at (8.5, 1.5)
 *   microtask lane   x 0..10, y 5..7
 *   macrotask lane   x 0..10, y 8.5..10.5
 *
 * Queue heads sit at x≈0 (nearest the stack); new items join at the far end.
 */
const COLS = 10
const ROWS = 11.5

const STACK = { x: 0, y: 0, w: 3, d: 3 }
const WEB = { x: 4, y: 0, w: 2.6, d: 3 }
const MICRO = { x: 0, y: 5, w: COLS, d: 2 }
const MACRO = { x: 0, y: 8.5, w: COLS, d: 2 }

const FRAME_H = 0.7
const FRAME_GAP = 0.12
const SLOT = 3.1
const ITEM = { w: 2.8, d: 1.5, h: 0.6 }

const slotX = (i: number) => 0.3 + i * SLOT

function anchor(zone: Zone, step: Step, index = 0): Point3 {
  switch (zone) {
    case 'stack':
      return { x: STACK.x + 1.5, y: STACK.y + 1.5, z: Math.max(step.stack.length, 1) * (FRAME_H + FRAME_GAP) }
    case 'web':
      return { x: WEB.x + 1.3, y: WEB.y + 1.5, z: 0.8 }
    case 'micro':
      return { x: slotX(index) + ITEM.w / 2, y: MICRO.y + 1, z: ITEM.h }
    case 'macro':
      return { x: slotX(index) + ITEM.w / 2, y: MACRO.y + 1, z: ITEM.h }
  }
}

const arrowColor: Record<Zone, string> = {
  stack: shades.stack.left,
  web: shades.webapi.left,
  micro: shades.micro.left,
  macro: shades.macro.left,
}

export function Scene({ step, stepIndex }: { step: Step; stepIndex: number }) {
  const focus = new Set(step.focus ?? [])
  const top = step.stack.length - 1

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 3.5)}
      className="h-auto w-full"
      role="img"
      aria-label={`Event loop scene. Call stack: ${step.stack.map((f) => f.label).join(', ') || 'empty'}. Microtasks: ${
        step.micro.map((m) => m.label).join(', ') || 'none'
      }. Macrotasks: ${step.macro.map((m) => m.label).join(', ') || 'none'}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />

      {/* Pads, back to front */}
      <IsoPad {...STACK} tone="stack" label="call stack" active={focus.has('stack')} />
      <IsoPad {...WEB} tone="webapi" label="web APIs" active={focus.has('web')} />
      <IsoRing cx={8.5} cy={1.5} r={1.2} spinning={!!step.loop} label="event loop" />
      <IsoPad {...MICRO} tone="micro" label="microtask queue" active={focus.has('micro')} />
      <IsoPad {...MACRO} tone="macro" label="macrotask queue" active={focus.has('macro')} />

      {/* Call stack: frames pile up; the top one is running. */}
      <AnimatePresence>
        {step.stack.map((f, i) => (
          <IsoBlock
            key={`stack-${f.id}`}
            at={{ x: STACK.x, y: STACK.y, z: i * (FRAME_H + FRAME_GAP) }}
            w={STACK.w}
            d={STACK.d}
            h={FRAME_H}
            tone={f.id === 'main' ? 'neutral' : 'stack'}
            label={f.label}
            active={i === top}
            enterFrom={{ x: 0, y: 0, z: 2.5 }}
            exitTo={{ x: 0, y: 0, z: 2.5 }}
          />
        ))}
      </AnimatePresence>

      {/* Web APIs: timers the host is holding. */}
      <AnimatePresence>
        {step.web.map((t) => (
          <IsoBlock
            key={`web-${t.id}`}
            at={{ x: WEB.x + 0.2, y: WEB.y + 0.5, z: 0 }}
            w={2.2}
            d={2}
            h={0.6}
            tone="webapi"
            label={t.label}
            active
            enterFrom={{ x: -3, y: 0, z: 2 }}
            exitTo={{ x: -3.5, y: 8, z: 0.5 }}
          />
        ))}
      </AnimatePresence>

      {/* Queues: head at x≈0; items glide forward as the head leaves. */}
      <AnimatePresence>
        {step.micro.map((m, i) => (
          <IsoBlock
            key={`micro-${m.id}`}
            at={{ x: slotX(i), y: MICRO.y + 0.25, z: 0 }}
            {...ITEM}
            tone="micro"
            label={m.label}
            enterFrom={{ x: 3, y: 0, z: 1.5 }}
            exitTo={{ x: 0, y: -4.5, z: 2 }}
          />
        ))}
      </AnimatePresence>
      <AnimatePresence>
        {step.macro.map((m, i) => (
          <IsoBlock
            key={`macro-${m.id}`}
            at={{ x: slotX(i), y: MACRO.y + 0.25, z: 0 }}
            {...ITEM}
            tone="macro"
            label={m.label}
            enterFrom={{ x: 3, y: 0, z: 1.5 }}
            exitTo={{ x: 0, y: -8, z: 2 }}
          />
        ))}
      </AnimatePresence>

      <AnimatePresence>
        {step.arrow && (
          <IsoArrow
            key={`arrow-${stepIndex}`}
            from={anchor(step.arrow.from, step)}
            to={anchor(step.arrow.to, step, step.arrow.toIndex)}
            color={arrowColor[step.arrow.to]}
          />
        )}
      </AnimatePresence>
    </svg>
  )
}
