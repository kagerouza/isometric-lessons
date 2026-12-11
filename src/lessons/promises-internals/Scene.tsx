import { AnimatePresence, motion } from 'motion/react'
import { IsoArrow, IsoBlock, IsoGrid, IsoPad, shades, viewBoxFor, type Point3, type ShadeName } from '../../iso'
import type { Anchor, PromiseId, PState, Step } from './steps'

/*
 * Floor plan (world units). The chain snakes so it fits a tight floor:
 *
 *   row 1   p1 x 0..3.2      p2 x 4..7.2       p3 x 8..11.2     (y 0..3)
 *   row 2   timer x 0..3.2   p5 x 4..7.2  <--  p4 x 8..11.2     (y 4.5..7.5)
 *   microtask queue          x 0..11.2, y 9..11                 head at x≈0
 *
 * Inside a promise pad: the state block sits at the back, the reactions list in front.
 */
const COLS = 11.2
const ROWS = 12

type Rect = { x: number; y: number; w: number; d: number }
const PAD_W = 3.2
const PAD_D = 3
const PADS: Record<PromiseId, Rect> = {
  p1: { x: 0, y: 0, w: PAD_W, d: PAD_D },
  p2: { x: 4, y: 0, w: PAD_W, d: PAD_D },
  p3: { x: 8, y: 0, w: PAD_W, d: PAD_D },
  p4: { x: 8, y: 4.5, w: PAD_W, d: PAD_D },
  p5: { x: 4, y: 4.5, w: PAD_W, d: PAD_D },
}
const PAD_LABEL: Record<PromiseId, string> = {
  p1: 'p1',
  p2: 'p2 = p1.then',
  p3: 'p3 = p2.then',
  p4: 'p4 = p3.then',
  p5: 'p5 = p4.catch',
}
/** Painting order: lower x + y first. */
const ORDER: PromiseId[] = ['p1', 'p2', 'p3', 'p5', 'p4']
const TIMER: Rect = { x: 0, y: 4.5, w: PAD_W, d: PAD_D }
const QUEUE: Rect = { x: 0, y: 9, w: COLS, d: 2 }

const STATE = { dx: 0.2, dy: 0.25, w: 2.8, d: 1.2, h: 0.5 }
const REACT = { dx: 0.2, dy: 1.75, w: 2.8, d: 1, h: 0.25 }
const ITEM = { w: 2.8, d: 1.5, h: 0.5 }
const slotX = (i: number) => 0.3 + i * 3.1

const stateTone: Record<PState, ShadeName> = { pending: 'neutral', fulfilled: 'micro', rejected: 'webapi' }

/** Which promise each reaction lives on (so a queued job can fly in from there). */
const reactionHome: Record<string, PromiseId> = { r2: 'p1', r3: 'p2', r4: 'p3', r5: 'p4' }

/** Child promise → the arrow from the promise whose .then created it (edge to edge). */
const LINKS: Record<Exclude<PromiseId, 'p1'>, [Point3, Point3]> = {
  p2: [{ x: 3.2, y: 1.5, z: 0.3 }, { x: 4, y: 1.5, z: 0.3 }],
  p3: [{ x: 7.2, y: 1.5, z: 0.3 }, { x: 8, y: 1.5, z: 0.3 }],
  p4: [{ x: 9.6, y: 3, z: 0.3 }, { x: 9.6, y: 4.5, z: 0.3 }],
  p5: [{ x: 8, y: 6, z: 0.3 }, { x: 7.2, y: 6, z: 0.3 }],
}

function anchor(a: Anchor): Point3 {
  if (a === 'queue') return { x: slotX(0) + ITEM.w / 2, y: QUEUE.y + 1, z: ITEM.h }
  if (a === 'timer') return { x: TIMER.x + 1.6, y: TIMER.y + 1.2, z: 0.5 }
  const p = PADS[a]
  return { x: p.x + 1.6, y: p.y + 0.85, z: STATE.h }
}

export function Scene({ step, stepIndex }: { step: Step; stepIndex: number }) {
  const focus = new Set(step.focus ?? [])
  const byId = new Map(step.promises.map((p) => [p.id, p]))

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Promises scene. ${step.promises
        .map((p) => `${p.id} is ${p.state}${p.reactions.length ? ` with ${p.reactions.length} reaction` : ''}`)
        .join('. ')}. Microtask queue: ${step.queue.map((j) => j.label).join(', ') || 'empty'}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />

      {/* Pads, back to front. Promise pads appear as .then creates them. */}
      <AnimatePresence>
        {ORDER.filter((id) => byId.has(id)).map((id) => (
          <motion.g key={`pad-${id}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <IsoPad {...PADS[id]} tone={stateTone[byId.get(id)!.state]} label={PAD_LABEL[id]} active={focus.has(id)} />
          </motion.g>
        ))}
      </AnimatePresence>
      <IsoPad {...TIMER} tone="webapi" label="host timer" active={focus.has('timer')} />
      <IsoPad {...QUEUE} tone="macro" label="microtask queue" active={focus.has('queue')} />

      {/* "created by" links between promises. */}
      <AnimatePresence>
        {(['p2', 'p3', 'p5', 'p4'] as const)
          .filter((id) => byId.has(id))
          .map((id) => (
            <IsoArrow key={`link-${id}`} from={LINKS[id][0]} to={LINKS[id][1]} color={shades.neutral.edge} arc={0.6} />
          ))}
      </AnimatePresence>

      {/* The timer the executor started. */}
      <AnimatePresence>
        {step.timer && (
          <IsoBlock
            key={`timer-${step.timer.id}`}
            at={{ x: TIMER.x + 0.2, y: TIMER.y + 0.5, z: 0 }}
            w={2.8}
            d={2}
            h={0.5}
            tone="webapi"
            label={step.timer.label}
            active
            enterFrom={{ x: 0, y: -4, z: 1.5 }}
            exitTo={{ x: 0, y: -4.5, z: 1.5 }}
          />
        )}
      </AnimatePresence>

      {/* Each promise: a state block and its reactions list. */}
      {ORDER.map((id) => {
        const p = byId.get(id)
        const pad = PADS[id]
        return (
          <AnimatePresence key={`group-${id}`}>
            {p && (
              <IsoBlock
                key={`state-${id}`}
                at={{ x: pad.x + STATE.dx, y: pad.y + STATE.dy, z: 0 }}
                w={STATE.w}
                d={STATE.d}
                h={STATE.h}
                tone={stateTone[p.state]}
                label={p.label}
                enterFrom={{ x: 0, y: 0, z: 2 }}
              />
            )}
            {p?.reactions.map((r) => (
              <IsoBlock
                key={`react-${r.id}`}
                at={{ x: pad.x + REACT.dx, y: pad.y + REACT.dy, z: 0 }}
                w={REACT.w}
                d={REACT.d}
                h={REACT.h}
                tone="macro"
                label={r.label}
                labelOn="top"
                enterFrom={{ x: 0, y: 0, z: 1.5 }}
                exitTo={{ x: slotX(0) - pad.x, y: QUEUE.y + 0.25 - pad.y - REACT.dy, z: 0.5 }}
              />
            ))}
          </AnimatePresence>
        )
      })}

      {/* Microtask queue: settled promises' reactions wait here as jobs. */}
      <AnimatePresence>
        {step.queue.map((j, i) => {
          const home = PADS[reactionHome[j.id] ?? 'p1']
          return (
            <IsoBlock
              key={`queue-${j.id}`}
              at={{ x: slotX(i), y: QUEUE.y + 0.25, z: 0 }}
              {...ITEM}
              tone={j.run ? 'stack' : 'macro'}
              label={j.label}
              active={!!j.run}
              enterFrom={{ x: home.x + REACT.dx - slotX(i), y: home.y + REACT.dy - QUEUE.y - 0.25, z: 1 }}
              exitTo={{ x: 0, y: 0, z: 2.5 }}
            />
          )
        })}
      </AnimatePresence>

      <AnimatePresence>
        {step.arrow && (
          <IsoArrow
            key={`arrow-${stepIndex}`}
            from={anchor(step.arrow.from)}
            to={anchor(step.arrow.to)}
            color={shades[step.arrow.tone].left}
            arc={1.5}
          />
        )}
      </AnimatePresence>
    </svg>
  )
}
