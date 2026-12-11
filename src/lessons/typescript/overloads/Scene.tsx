import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoLink, shades, viewBoxFor, type ShadeName } from '../../../iso'
import type { SigState, Step } from './steps'

/*
 * Floor plan (world units). The signatures form a stack read top to bottom: each row is one step
 * forward (+1.6, +1.6), which on screen is straight down. The call sits level with the row it is
 * being checked against (anti-diagonal, to the left) and moves down as overloads fail; the
 * declared variable appears level with the matching row, to the right.
 *
 *   row i      centre (5.4 + 1.6i, 4.0 + 1.6i), w 5 (thin plates, label on top)
 *   call       row centre + (-3.2, +3.2), w 3
 *   result     row centre + (+3.4, -3.4), w 2.8
 */
const COLS = 12
const ROWS = 11
const SIG = { w: 5, d: 1.2, h: 0.35 }
const CALL = { w: 3, d: 1.2, h: 0.5 }
const RESULT = { w: 2.8, d: 1.2, h: 0.3 }

const rowCentre = (i: number) => ({ x: 5.4 + 1.6 * i, y: 4.0 + 1.6 * i })
const callCentre = (i: number) => ({ x: rowCentre(i).x - 3.2, y: rowCentre(i).y + 3.2 })
const resultCentre = (i: number) => ({ x: rowCentre(i).x + 3.4, y: rowCentre(i).y - 3.4 })

const toneOf: Record<SigState, ShadeName> = {
  idle: 'neutral',
  focus: 'stack',
  type: 'macro',
  ok: 'micro',
  error: 'webapi',
  hidden: 'neutral',
}

const corner = (c: { x: number; y: number }, s: { w: number; d: number }) => ({ x: c.x - s.w / 2, y: c.y - s.d / 2, z: 0 })
const at = (c: { x: number; y: number }) => ({ ...c, z: 0 })
const lineColor = (s: SigState) => (s === 'error' ? shades.webapi.top : s === 'ok' ? shades.micro.left : shades.stack.top)

export function Scene({ step }: { step: Step }) {
  const { sigs, call, result } = step

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Signatures: ${sigs.map((s) => `${s.label} (${s.state})`).join(', ')}.${call ? ` Call ${call.label} at row ${call.row + 1}.` : ''}${
        result ? ` ${result.label}.` : ''
      }`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />

      {/* Links first, so the blocks cover their ends. */}
      <AnimatePresence>
        {call && (
          <IsoLink key={`call-link-${call.row}`} from={at(callCentre(call.row))} to={at(rowCentre(call.row))} color={lineColor(call.state)} active={call.state === 'focus'} />
        )}
        {result && <IsoLink key={`result-link-${result.row}`} from={at(rowCentre(result.row))} to={at(resultCentre(result.row))} color={shades.micro.left} active />}
      </AnimatePresence>

      <AnimatePresence>
        {sigs.map((s, i) => (
          <IsoBlock
            key={`sig-${s.id}`}
            at={corner(rowCentre(i), SIG)}
            {...SIG}
            tone={toneOf[s.state]}
            label={s.label}
            labelOn="top"
            active={s.state === 'focus'}
            enterFrom={{ x: 0, y: 0, z: 2 }}
            exitTo={{ x: 0, y: 0, z: 2 }}
          />
        ))}
      </AnimatePresence>

      <AnimatePresence>
        {call && (
          <IsoBlock
            key={`call-${call.label}`}
            at={corner(callCentre(call.row), CALL)}
            {...CALL}
            tone={toneOf[call.state]}
            label={call.label}
            active={call.state === 'focus' || call.state === 'error'}
            enterFrom={{ x: -1, y: 1, z: 1 }}
          />
        )}
        {result && (
          <IsoBlock
            key={`result-${result.label}`}
            at={corner(resultCentre(result.row), RESULT)}
            {...RESULT}
            tone={toneOf[result.state]}
            label={result.label}
            labelOn="top"
            enterFrom={{ x: 0, y: 0, z: 1.5 }}
          />
        )}
      </AnimatePresence>
    </svg>
  )
}
