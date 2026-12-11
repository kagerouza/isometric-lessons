import { AnimatePresence } from 'motion/react'
import { IsoArrow, IsoBlock, IsoGrid, IsoPad, shades, viewBoxFor, type Point3 } from '../../iso'
import type { BindId, ObjId, Step } from './steps'

/*
 * Floor plan (world units):
 *
 *   variables   x 0..3.2,  y 0..7.4   one row per binding: a, b, user, admin, obj (top to bottom)
 *   heap        x 4.6..9.6, y 0..7.4  the literal compared on line 11 (top), the shared object
 *                                     (middle, between user and admin), { name: 'Ken' } (bottom)
 *
 * Arrows run from a binding's top face to the object it refers to.
 */
const COLS = 9.8
const ROWS = 8.2

const VARS = { x: 0, y: 0, w: 3.2, d: 7.4 }
const HEAP = { x: 4.6, y: 0, w: 5, d: 7.4 }

const BIND = { x: 0.3, w: 2.6, d: 1.1, h: 0.5 }
const OBJ = { x: 5, w: 4.3, d: 1.2, h: 0.6 }

const bindY: Record<BindId, number> = { a: 0.4, b: 1.8, user: 3.2, admin: 4.6, obj: 6.0 }
const objY: Record<ObjId, number> = { lit: 0.6, o1: 3.9, ken: 6.0 }

const from = (id: BindId): Point3 => ({ x: BIND.x + BIND.w - 0.3, y: bindY[id] + BIND.d / 2, z: BIND.h })
const to = (id: ObjId): Point3 => ({ x: OBJ.x + 0.3, y: objY[id] + OBJ.d / 2, z: OBJ.h })

export function Scene({ step }: { step: Step }) {
  const focus = new Set<string>(step.focus ?? [])
  // Paint back to front: rows are already ordered by y, so sort by it.
  const bindings = [...step.bindings].sort((p, q) => bindY[p.id] - bindY[q.id])
  const objects = [...step.objects].sort((p, q) => objY[p.id] - objY[q.id])

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Values and references scene. Variables: ${bindings.map((b) => b.label).join(', ')}. Heap: ${
        objects.length ? objects.map((o) => o.label).join(', ') : 'empty'
      }. ${step.refs.map((r) => `${r.from} points to ${r.to === 'o1' ? 'the shared object' : 'a new object'}`).join('. ')}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad {...VARS} tone="neutral" label="variables" active />
      <IsoPad {...HEAP} tone="micro" label="heap" active={objects.length > 0} />

      <AnimatePresence>
        {bindings.map((b) => (
          <IsoBlock
            key={`var-${b.id}`}
            at={{ x: BIND.x, y: bindY[b.id], z: 0 }}
            w={BIND.w}
            d={BIND.d}
            h={BIND.h}
            tone={b.tone}
            label={b.label}
            labelOn="top"
            active={focus.has(b.id)}
            // b is a copy of a, so it slides out of a's row.
            enterFrom={b.id === 'b' ? { x: 0, y: bindY.a - bindY.b, z: 0.8 } : { x: 0, y: 0, z: 1.5 }}
            exitTo={{ x: 0, y: 0, z: 1.5 }}
          />
        ))}
      </AnimatePresence>

      <AnimatePresence>
        {objects.map((o) => (
          <IsoBlock
            key={`heap-${o.id}`}
            at={{ x: OBJ.x, y: objY[o.id], z: 0 }}
            w={OBJ.w}
            d={OBJ.d}
            h={OBJ.h}
            tone={o.tone}
            label={o.label}
            active={focus.has(o.id)}
            enterFrom={{ x: 0, y: 0, z: 2 }}
            exitTo={{ x: 0, y: 0, z: -0.6 }}
          />
        ))}
      </AnimatePresence>

      <AnimatePresence>
        {step.refs.map((r) => (
          <IsoArrow
            key={`ref-${r.from}-${r.to}`}
            from={from(r.from)}
            to={to(r.to)}
            color={r.from === 'obj' ? shades.stack.left : shades.neutral.edge}
            arc={1}
          />
        ))}
      </AnimatePresence>
    </svg>
  )
}
