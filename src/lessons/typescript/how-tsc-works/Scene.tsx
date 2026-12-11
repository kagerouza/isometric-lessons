import { AnimatePresence } from 'motion/react'
import { IsoArrow, IsoBlock, IsoGrid, IsoPad, shades, viewBoxFor, type ShadeName } from '../../../iso'
import type { Phase, Piece, PieceState, Step } from './steps'

/*
 * Floor plan (world units). The compiler's pipeline as four zones in a row along +x; the file's
 * five top-level declarations travel through them as a column of plates (one row per declaration).
 *
 *   zones    x 0.3 · 3.9 · 7.5 · 11.1 (w 3.2), y 0.3..5.5   scan + parse · bind · check · emit
 *   plates   zone x + 0.2, w 2.8 × d 0.8, rows at y 0.55 + k × 1.0 (k = 0..4)
 *   in emit  erased plates flatten (h 0.08); the enum grows (h 0.42, low enough not to hide the row behind): it becomes a real object
 */
const COLS = 14.6
const ROWS = 6.4
const ZONE_X = [0.3, 3.9, 7.5, 11.1]
const ZONE = { y: 0.3, w: 3.2, d: 5.2 }
const PLATE = { w: 2.8, d: 0.8 }
const ZONE_NAME = ['scan + parse', 'bind', 'check', 'emit']

const PIECES: Piece[] = ['user', 'role', 'ann', 'greet', 'bad']
const LABEL: Record<Piece, string> = {
  user: 'User',
  role: 'Role',
  ann: 'ann',
  greet: 'greet()',
  bad: 'bad',
}

const toneOf: Record<PieceState, ShadeName> = {
  type: 'macro',
  focus: 'stack',
  ok: 'micro',
  error: 'webapi',
  erased: 'neutral',
}

function heightOf(piece: Piece, state: PieceState, phase: Phase) {
  if (state === 'erased') return 0.08
  if (phase === 3 && piece === 'role') return 0.42
  return 0.3
}

export function Scene({ step }: { step: Step }) {
  const { phase, pieces } = step
  const zx = ZONE_X[phase]
  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 1.6)}
      className="h-auto w-full"
      role="img"
      aria-label={`Phase: ${ZONE_NAME[phase]}. ${PIECES.map((p) => `${LABEL[p]} ${pieces[p]}`).join(', ')}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />

      {ZONE_X.map((x, i) => (
        <IsoPad
          key={`zone-${i}`}
          x={x}
          y={ZONE.y}
          w={ZONE.w}
          d={ZONE.d}
          tone={i === phase ? 'stack' : i < phase ? 'macro' : 'neutral'}
          label={ZONE_NAME[i]}
          active={i === phase}
        />
      ))}

      <AnimatePresence>
        {phase > 0 && (
          <IsoArrow
            key={`flow-${phase}`}
            from={{ x: ZONE_X[phase - 1] + ZONE.w, y: 0.15, z: 0 }}
            to={{ x: zx, y: 0.15, z: 0 }}
            color={shades.stack.top}
            arc={0.8}
          />
        )}
      </AnimatePresence>

      {PIECES.map((p, k) => {
        const state = pieces[p]
        return (
          <IsoBlock
            key={`piece-${p}`}
            at={{ x: zx + 0.2, y: 0.55 + k * 1.0, z: 0 }}
            w={PLATE.w}
            d={PLATE.d}
            h={heightOf(p, state, phase)}
            tone={toneOf[state]}
            label={state === 'erased' ? `${LABEL[p]} ✕` : phase === 3 && p === 'role' ? 'var Role' : LABEL[p]}
            labelOn="top"
            active={state === 'focus' || state === 'error'}
          />
        )
      })}
    </svg>
  )
}
