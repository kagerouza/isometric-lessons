import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoLink, IsoPad, shades, viewBoxFor, type ShadeName } from '../../../iso'
import type { Member, MemberState, Step } from './steps'

/*
 * Floor plan (world units). x's type is a set of three members sitting level on screen
 * (the floor's anti-diagonal). The plate behind them shows x's type at the current line.
 * A member handled by a return moves forward (+2.2, +2.2) and leaves an empty slot behind.
 *
 *   x plate     centre (2.6, 0.9), w 5 (behind the row, clear of null)
 *   members     string (3.4, 7.0) · number (5.6, 4.8) · null (7.8, 2.6)
 *   handled     each member's centre + (2.2, 2.2)
 */
const COLS = 11.5
const ROWS = 10.2
const BLOCK = { w: 2.4, d: 1.4, h: 0.8 }
const DONE = { w: 2.4, d: 1.4, h: 0.3 }
const PLATE = { w: 5, d: 1.2, h: 0.25 }
const SHIFT = 2.2

const CENTRE: Record<Member, { x: number; y: number }> = {
  str: { x: 3.4, y: 7.0 },
  num: { x: 5.6, y: 4.8 },
  nul: { x: 7.8, y: 2.6 },
}
const X_CENTRE = { x: 2.6, y: 0.9 }
const LABEL: Record<Member, string> = { str: 'string', num: 'number', nul: 'null' }
const MEMBERS: Member[] = ['nul', 'num', 'str']

const toneOf: Record<MemberState, ShadeName> = {
  in: 'macro',
  focus: 'stack',
  out: 'neutral',
  done: 'micro',
  error: 'webapi',
}

const corner = (c: { x: number; y: number }, s: { w: number; d: number }) => ({ x: c.x - s.w / 2, y: c.y - s.d / 2, z: 0 })
const doneCentre = (m: Member) => ({ x: CENTRE[m].x + SHIFT, y: CENTRE[m].y + SHIFT })

export function Scene({ step }: { step: Step }) {
  const { members } = step
  const live = MEMBERS.filter((m) => members[m] !== 'done')

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2)}
      className="h-auto w-full"
      role="img"
      aria-label={`x is ${step.xType}. ${MEMBERS.map((m) => `${LABEL[m]}: ${members[m]}`).join(', ')}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />

      {/* Empty slots stay visible, so a handled member leaves a hole in the set. */}
      {MEMBERS.map((m) => (
        <IsoPad key={`slot-${m}`} {...corner(CENTRE[m], BLOCK)} w={BLOCK.w} d={BLOCK.d} tone="neutral" />
      ))}

      {/* "x can be this": links from the plate to the members still in x's type here. */}
      <AnimatePresence>
        {live
          .filter((m) => members[m] !== 'out')
          .map((m) => (
            <IsoLink
              key={`link-${m}`}
              from={{ ...X_CENTRE, z: 0 }}
              to={{ ...CENTRE[m], z: 0 }}
              color={members[m] === 'focus' ? shades.stack.top : members[m] === 'error' ? shades.webapi.top : shades.macro.left}
              active={members[m] === 'focus'}
            />
          ))}
        {MEMBERS.filter((m) => members[m] === 'done').map((m) => (
          <IsoLink key={`gone-${m}`} from={{ ...CENTRE[m], z: 0 }} to={{ ...doneCentre(m), z: 0 }} color={shades.micro.left} dashed />
        ))}
      </AnimatePresence>

      <IsoBlock at={corner(X_CENTRE, PLATE)} {...PLATE} tone="neutral" label={`x: ${step.xType}`} labelOn="top" />

      {MEMBERS.map((m) => {
        const state = members[m]
        const done = state === 'done'
        return (
          <IsoBlock
            key={`member-${m}`}
            at={done ? corner(doneCentre(m), DONE) : corner(CENTRE[m], BLOCK)}
            {...(done ? DONE : BLOCK)}
            tone={toneOf[state]}
            label={done ? `${LABEL[m]} ✓` : LABEL[m]}
            labelOn={done ? 'top' : 'front'}
            active={state === 'focus' || state === 'error'}
          />
        )
      })}
    </svg>
  )
}
