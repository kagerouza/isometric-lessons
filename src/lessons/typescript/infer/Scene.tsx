import { AnimatePresence } from 'motion/react'
import { IsoArrow, IsoBlock, IsoGrid, IsoLink, IsoPad, shades, viewBoxFor, type ShadeName } from '../../../iso'
import type { Cell, Step, Tone } from './steps'

/*
 * Floor plan (world units). The pattern after extends is laid out as a row of pieces on the
 * anti-diagonal (level on screen); the input type sits in front of it, split the same way, so each
 * input piece lines up with the pattern piece it must match. An infer slot is a thin plate: a hole.
 * When it captures, an arrow carries that piece to the result plate at the front.
 *
 *   at(t, f) = centre (OX + t + f, OY - t + f): t along the anti-diagonal, f toward the viewer
 *   columns       t = -3.4 / 0 / 3.4
 *   pattern row   f = -1.4   (blocks 3.2 × 1.2, h 0.6; slots h 0.2)
 *   input row     f = +1.4
 *   result plate  f = 4.2, t = 0   (5.6 × 1.2)
 *   floor         13.8 × 11.2
 */
const COLS = 13.8
const ROWS = 11.2
const OX = 6.6
const OY = 5.6
const BLOCK = { w: 3.2, d: 1.2, h: 0.6 }
const SLOT_H = 0.2
const RESULT = { w: 5.6, d: 1.2, h: 0.3 }
const F_PATTERN = -1.4
const F_INPUT = 1.4
const F_RESULT = 4.2
const COL_T = [-3.4, 0, 3.4]

const toneOf: Record<Tone, ShadeName> = { idle: 'neutral', type: 'macro', focus: 'stack', ok: 'micro', error: 'webapi' }

const at = (t: number, f: number) => ({ x: OX + t + f, y: OY - t + f })
const corner = (c: { x: number; y: number }, s: { w: number; d: number }, z = 0) => ({ x: c.x - s.w / 2, y: c.y - s.d / 2, z })

function Piece({ cell, f, col }: { cell: Cell; f: number; col: number }) {
  const h = cell.slot ? SLOT_H : BLOCK.h
  return (
    <IsoBlock
      at={corner(at(COL_T[col], f), BLOCK)}
      w={BLOCK.w}
      d={BLOCK.d}
      h={h}
      tone={toneOf[cell.tone]}
      label={cell.label}
      labelOn={cell.slot ? 'top' : 'front'}
      active={cell.tone === 'focus' || cell.tone === 'error'}
    />
  )
}

export function Scene({ step }: { step: Step }) {
  const { pattern, input, capture } = step
  const linkColor = (a: Cell, b: Cell) =>
    a.tone === 'error' || b.tone === 'error' ? shades.webapi.top : a.tone === 'ok' && b.tone === 'ok' ? shades.micro.left : shades.neutral.edge

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 3)}
      className="h-auto w-full"
      role="img"
      aria-label={`Pattern: ${pattern.map((c) => c?.label ?? '').join(' ')}. Input: ${input.map((c) => c?.label ?? '').join(' ')}. Result: ${step.result || 'pending'}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />

      {[F_PATTERN, F_INPUT].flatMap((f) =>
        COL_T.map((t, i) => <IsoPad key={`slot-${f}-${i}`} {...corner(at(t, f), BLOCK)} w={BLOCK.w} d={BLOCK.d} tone="neutral" />),
      )}

      {/* Each input piece is matched against the pattern piece behind it. */}
      <AnimatePresence>
        {COL_T.map((t, i) => {
          const p = pattern[i]
          const q = input[i]
          if (!p || !q) return null
          return <IsoLink key={`match-${i}`} from={{ ...at(t, F_PATTERN), z: 0 }} to={{ ...at(t, F_INPUT), z: 0 }} color={linkColor(p, q)} />
        })}
      </AnimatePresence>

      <AnimatePresence>
        {pattern.map((cell, i) => (cell ? <Piece key={`pattern-${i}`} cell={cell} f={F_PATTERN} col={i} /> : null))}
      </AnimatePresence>
      <AnimatePresence>
        {input.map((cell, i) => (cell ? <Piece key={`input-${i}`} cell={cell} f={F_INPUT} col={i} /> : null))}
      </AnimatePresence>

      <IsoBlock
        at={corner(at(0, F_RESULT), RESULT)}
        {...RESULT}
        tone={toneOf[step.resultTone]}
        label={step.result || '?'}
        labelOn="top"
        active={step.resultTone === 'focus'}
      />

      <AnimatePresence>
        {capture !== null && (
          <IsoArrow
            key={`capture-${capture}-${step.result}`}
            from={{ ...at(COL_T[capture], F_INPUT), z: BLOCK.h }}
            to={{ ...at(0, F_RESULT), z: RESULT.h }}
            color={shades.micro.top}
            arc={1.2}
          />
        )}
      </AnimatePresence>
    </svg>
  )
}
