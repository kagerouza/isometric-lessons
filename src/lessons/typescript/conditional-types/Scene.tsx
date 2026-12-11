import { AnimatePresence } from 'motion/react'
import type { ReactNode } from 'react'
import { IsoBlock, IsoGrid, IsoLink, IsoPad, shades, viewBoxFor, type ShadeName } from '../../../iso'
import type { Member, Step, Tone } from './steps'

/*
 * Floor plan (world units). A conditional type is a fork. The input's members wait in a row on the
 * anti-diagonal (level on screen), the condition is a plate in the middle, and two branch pads sit in
 * front of it: true to the left, false to the right. Results stack up on their branch pad; the
 * union of everything that came out is printed on the plate at the very front.
 *
 *   at(t, f) = centre (OX + t + f, OY - t + f): t along the anti-diagonal, f toward the viewer
 *   input row    f = -2.8, t = -2.6 / 0 / 2.6   (blocks 2.4 × 1.2, a wrapped [T] is 3.4 wide)
 *   fork plate   f = 0,   t = 0                 (6 × 1.2)
 *   branch pads  f = 2.6, t = -2.7 (true) / 2.7 (false)   (3.6 × 1.8; results stack in z)
 *   result plate f = 4.8, t = 0                 (5 × 1.2)
 *   floor        14.3 × 12.6
 */
const COLS = 14.3
const ROWS = 12.6
const OX = 6.8
const OY = 6.2
const BLOCK = { w: 2.4, d: 1.2, h: 0.55 }
const WIDE = 3.4
const FORK = { w: 6, d: 1.2, h: 0.3 }
const PAD = { w: 3.6, d: 1.8 }
const RESULT = { w: 5, d: 1.2, h: 0.3 }
const F_IN = -2.8
const F_PAD = 2.6
const F_RESULT = 4.8
const T_PAD = { true: -2.7, false: 2.7 }

const toneOf: Record<Tone, ShadeName> = { type: 'macro', focus: 'stack', ok: 'micro', drop: 'webapi' }

const at = (t: number, f: number) => ({ x: OX + t + f, y: OY - t + f })
const corner = (c: { x: number; y: number }, s: { w: number; d: number }, z = 0) => ({ x: c.x - s.w / 2, y: c.y - s.d / 2, z })
const inputT = (i: number, n: number) => (n === 1 ? 0 : n === 2 ? (i - 0.5) * 2.6 : (i - 1) * 2.6)

export function Scene({ step }: { step: Step }) {
  const { members } = step
  const inRow = members.filter((m) => m.where === 'in' || m.where === 'test')
  const used = { true: members.some((m) => m.where === 'true'), false: members.some((m) => m.where === 'false') }
  const resultTone: ShadeName = step.resultTone === 'ok' ? 'micro' : step.resultTone === 'focus' ? 'stack' : 'neutral'
  const fork = at(0, 0)

  // Every block with its depth, painted back to front.
  const items: { depth: number; node: ReactNode }[] = []
  const place = (m: Member) => {
    const w = m.wide ? WIDE : BLOCK.w
    if (m.where === 'in' || m.where === 'test') {
      const c = at(inputT(inRow.indexOf(m), inRow.length), F_IN)
      return { at: corner(c, { w, d: BLOCK.d }), f: F_IN }
    }
    const branch = members.filter((o) => o.where === m.where)
    const c = at(T_PAD[m.where], F_PAD)
    return { at: corner(c, { w, d: BLOCK.d }, branch.indexOf(m) * BLOCK.h), f: F_PAD + branch.indexOf(m) * 0.01 }
  }
  for (const m of members) {
    const p = place(m)
    items.push({
      depth: p.f + 0.5,
      node: (
        <IsoBlock
          key={`member-${m.id}`}
          at={p.at}
          w={m.wide ? WIDE : BLOCK.w}
          d={BLOCK.d}
          h={BLOCK.h}
          tone={toneOf[m.tone]}
          label={m.label}
          active={m.tone === 'focus'}
          enterFrom={{ x: 0, y: 0, z: 2 }}
        />
      ),
    })
  }
  items.push({
    depth: 0,
    node: (
      <IsoBlock
        key="fork"
        at={corner(fork, FORK)}
        {...FORK}
        tone={step.testActive ? 'stack' : 'neutral'}
        label={step.test}
        labelOn="top"
        active={step.testActive}
      />
    ),
  })
  items.push({
    depth: F_RESULT,
    node: (
      <IsoBlock
        key="result"
        at={corner(at(0, F_RESULT), RESULT)}
        {...RESULT}
        tone={resultTone}
        label={step.result ? `= ${step.result}` : '= ?'}
        labelOn="top"
      />
    ),
  })
  items.sort((a, b) => a.depth - b.depth)

  const linkColor = (on: boolean) => (on ? shades.micro.left : shades.neutral.edge)

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2)}
      className="h-auto w-full"
      role="img"
      aria-label={`${step.test} ${members.map((m) => `${m.label} on ${m.where}`).join(', ')}. Result: ${step.result || 'pending'}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />

      {[0, 1, 2].map((i) => (
        <IsoPad key={`slot-${i}`} {...corner(at(inputT(i, 3), F_IN), BLOCK)} w={BLOCK.w} d={BLOCK.d} tone="neutral" />
      ))}
      <IsoPad {...corner(at(T_PAD.true, F_PAD), PAD)} w={PAD.w} d={PAD.d} tone={used.true ? 'micro' : 'neutral'} label="true" active={used.true} />
      <IsoPad {...corner(at(T_PAD.false, F_PAD), PAD)} w={PAD.w} d={PAD.d} tone={used.false ? 'micro' : 'neutral'} label="false" active={used.false} />

      {/* The fork: input row → condition → both branches → result. */}
      <IsoLink from={{ ...at(0, F_IN), z: 0 }} to={{ ...fork, z: 0 }} color={step.testActive ? shades.stack.top : shades.neutral.edge} active={step.testActive} />
      <IsoLink from={{ ...fork, z: 0 }} to={{ ...at(T_PAD.true, F_PAD), z: 0 }} color={linkColor(used.true)} />
      <IsoLink from={{ ...fork, z: 0 }} to={{ ...at(T_PAD.false, F_PAD), z: 0 }} color={linkColor(used.false)} />
      <IsoLink from={{ ...at(T_PAD.true, F_PAD), z: 0 }} to={{ ...at(0, F_RESULT), z: 0 }} color={linkColor(used.true)} dashed />
      <IsoLink from={{ ...at(T_PAD.false, F_PAD), z: 0 }} to={{ ...at(0, F_RESULT), z: 0 }} color={linkColor(used.false)} dashed />

      <AnimatePresence>{items.map((it) => it.node)}</AnimatePresence>
    </svg>
  )
}
