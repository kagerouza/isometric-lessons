import { AnimatePresence } from 'motion/react'
import { IsoArrow, IsoBlock, IsoGrid, IsoPad, shades, viewBoxFor, type ShadeName } from '../../../iso'
import type { Col, Step, Tone } from './steps'

/*
 * Floor plan (world units). Four comparisons sit side by side on the floor's anti-diagonal, so the
 * columns are level on screen. In each column the Animal version of a type (the supertype side)
 * sits behind and the Dog version in front; arrows over them show which assignment tsc allows.
 *
 *   at(t, f) = centre (OX + t + f, OY - t + f): t runs along the anti-diagonal, f toward the viewer
 *   columns   t = -4.05 (arrays) · -1.35 (functions) · 1.35 (methods) · 4.05 (in / out)
 *   rows      back (Animal) f = -1.2 · front (Dog) f = +1.2
 *   blocks    3 × 1.2, h 0.7  ·  Cat object: 1.4 × 0.8 lying on top of the array block
 *   floor     13.9 × 12.1
 */
const COLS = 13.9
const ROWS = 12.1
const OX = 6.95
const OY = 6.05
const BLOCK = { w: 3, d: 1.2, h: 0.7 }
const CAT = { w: 1.4, d: 0.8, h: 0.45 }
const BACK = -1.2
const FRONT = 1.2
const ARROW_SIDE = 0.55

const COL_T: Record<Col, number> = { arr: -4.05, fn: -1.35, meth: 1.35, ann: 4.05 }
const COLUMNS: Col[] = ['arr', 'fn', 'meth', 'ann']

const toneOf: Record<Tone, ShadeName> = {
  idle: 'neutral',
  type: 'macro',
  focus: 'stack',
  ok: 'micro',
  error: 'webapi',
}

const at = (t: number, f: number) => ({ x: OX + t + f, y: OY - t + f })
const corner = (c: { x: number; y: number }, s: { w: number; d: number }, z = 0) => ({ x: c.x - s.w / 2, y: c.y - s.d / 2, z })

export function Scene({ step }: { step: Step }) {
  const { cols, arrows, cat } = step
  const catOn = cat === 'animals' ? at(COL_T.arr, BACK) : at(COL_T.arr, FRONT)

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 3)}
      className="h-auto w-full"
      role="img"
      aria-label={COLUMNS.flatMap((c) => {
        const p = cols[c]
        return p ? [`${p.sub} to ${p.sup}: ${arrows.some((a) => a.col === c && a.dir === 'up' && a.ok) ? 'allowed' : 'not allowed'}`] : []
      }).join('. ')}
    >
      <IsoGrid cols={COLS} rows={ROWS} />

      {/* Empty slots: every comparison has a place before it is shown. */}
      {COLUMNS.flatMap((c) =>
        [BACK, FRONT].map((f) => (
          <IsoPad key={`slot-${c}-${f}`} {...corner(at(COL_T[c], f), BLOCK)} w={BLOCK.w} d={BLOCK.d} tone="neutral" />
        )),
      )}

      {/* Back row first (lower x + y), then the front row. */}
      <AnimatePresence>
        {[BACK, FRONT].flatMap((f) =>
          COLUMNS.map((c) => {
            const p = cols[c]
            if (!p) return null
            const isBack = f === BACK
            const tone = isBack ? p.supTone : p.subTone
            return (
              <IsoBlock
                key={`${isBack ? 'sup' : 'sub'}-${c}`}
                at={corner(at(COL_T[c], f), BLOCK)}
                {...BLOCK}
                tone={toneOf[tone]}
                label={isBack ? p.sup : p.sub}
                active={tone === 'focus' || tone === 'error'}
              />
            )
          }),
        )}
      </AnimatePresence>

      <AnimatePresence>
        {cat !== 'none' && (
          <IsoBlock
            key="cat"
            at={corner(catOn, CAT, BLOCK.h)}
            {...CAT}
            tone={cat === 'dogs' ? 'webapi' : 'stack'}
            label="Cat"
            labelOn="top"
            active
          />
        )}
      </AnimatePresence>

      {/* up: Dog side into Animal side (left of the column) · down: Animal side into Dog side (right). */}
      <AnimatePresence>
        {arrows.map((a) => {
          const t = COL_T[a.col] + (a.dir === 'up' ? -ARROW_SIDE : ARROW_SIDE)
          const back = { ...at(t, BACK), z: BLOCK.h }
          const front = { ...at(t, FRONT), z: BLOCK.h }
          return (
            <IsoArrow
              key={`arrow-${a.col}-${a.dir}`}
              from={a.dir === 'up' ? front : back}
              to={a.dir === 'up' ? back : front}
              color={a.ok ? shades.micro.top : shades.webapi.top}
              arc={1.1}
            />
          )
        })}
      </AnimatePresence>
    </svg>
  )
}
