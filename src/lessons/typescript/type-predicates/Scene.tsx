import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoLink, shades, viewBoxFor, type ShadeName } from '../../../iso'
import type { Member, MemberState, Step } from './steps'

/*
 * Floor plan (world units). The members of the variable's type sit level on screen (the floor's
 * anti-diagonal); the plate behind them shows the type at this line, the plate in front shows the
 * predicate in play. The runtime value, when we know it, is a small token on its real member.
 *
 *   type plate    centre (2.6, 1.0), w 4.4            (behind the row)
 *   members       slot 0 (2.6, 7.0) · slot 1 (4.8, 4.8) · slot 2 (7.0, 2.6)    w 2.4, d 1.4
 *                 Pet part: Fish 0, Bird 1 · unknown part: string 0, number 1, other 2
 *   guard plate   centre (6.8, 7.4), w 4.4             (in front, right of Fish/string)
 *   value token   on top of its member, z 0.8
 */
const COLS = 9.4
const ROWS = 8.4
const BLOCK = { w: 2.4, d: 1.4, h: 0.8 }
const TOKEN = { w: 1.2, d: 0.8, h: 0.4 }
const PLATE = { w: 4.4, d: 1.0, h: 0.25 }
const TYPE_CENTRE = { x: 2.6, y: 1.0 }
const GUARD_CENTRE = { x: 6.8, y: 7.4 }

const SLOTS = [
  { x: 2.6, y: 7.0 },
  { x: 4.8, y: 4.8 },
  { x: 7.0, y: 2.6 },
]
const SLOT_OF: Record<Member, number> = { fish: 0, bird: 1, str: 0, num: 1, other: 2 }
const LABEL: Record<Member, string> = { fish: 'Fish', bird: 'Bird', str: 'string', num: 'number', other: 'other' }
// Back to front is the same for all (one row); draw right to left like the narrowing lesson.
const ORDER: Member[] = ['other', 'bird', 'num', 'fish', 'str']

const toneOf: Record<MemberState, ShadeName> = {
  in: 'macro',
  focus: 'stack',
  ok: 'micro',
  out: 'neutral',
  error: 'webapi',
}
const tokenTone = { idle: 'neutral', ok: 'micro', error: 'webapi' } as const

const corner = (c: { x: number; y: number }, s: { w: number; d: number }, z = 0) => ({ x: c.x - s.w / 2, y: c.y - s.d / 2, z })

export function Scene({ step }: { step: Step }) {
  const { members, value } = step
  const present = ORDER.filter((m) => members[m])

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2)}
      className="h-auto w-full"
      role="img"
      aria-label={`${step.plate}. ${present.map((m) => `${LABEL[m]}: ${members[m]}`).join(', ')}.${
        step.guard ? ` Predicate: ${step.guard}.` : ''
      }${value ? ` Runtime value ${value.label} is a ${LABEL[value.on]}.` : ''}`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />

      {/* "the type can be this": links from the type plate to the members still in it. */}
      <AnimatePresence>
        {present
          .filter((m) => members[m] !== 'out')
          .map((m) => (
            <IsoLink
              key={`link-${m}`}
              from={{ ...TYPE_CENTRE, z: 0 }}
              to={{ ...SLOTS[SLOT_OF[m]], z: 0 }}
              color={members[m] === 'focus' ? shades.stack.top : members[m] === 'ok' ? shades.micro.left : members[m] === 'error' ? shades.webapi.top : shades.macro.left}
              active={members[m] === 'focus'}
            />
          ))}
      </AnimatePresence>

      <IsoBlock at={corner(TYPE_CENTRE, PLATE)} {...PLATE} tone="neutral" label={step.plate} labelOn="top" />

      <AnimatePresence>
        {present.map((m) => {
          const state = members[m] as MemberState
          return (
            <IsoBlock
              key={`member-${m}`}
              at={corner(SLOTS[SLOT_OF[m]], BLOCK)}
              {...BLOCK}
              tone={toneOf[state]}
              label={LABEL[m]}
              active={state === 'focus' || state === 'error'}
              enterFrom={{ x: 0, y: 0, z: 2 }}
              exitTo={{ x: 0, y: 0, z: 2 }}
            />
          )
        })}
        {value && (
          <IsoBlock
            key={`value-${value.label}`}
            at={corner(SLOTS[SLOT_OF[value.on]], TOKEN, BLOCK.h)}
            {...TOKEN}
            tone={tokenTone[value.state]}
            label={value.label}
            labelOn="top"
            active={value.state === 'error'}
          />
        )}
      </AnimatePresence>

      {step.guard && <IsoBlock key={`guard-${step.guard}`} at={corner(GUARD_CENTRE, PLATE)} {...PLATE} tone="stack" label={step.guard} labelOn="top" />}
    </svg>
  )
}
