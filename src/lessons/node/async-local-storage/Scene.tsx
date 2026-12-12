import { AnimatePresence, motion } from 'motion/react'
import { FLOOR_TEXT_X, IsoBlock, IsoGrid, IsoPad, depth, shades, toIso, viewBoxFor, type Point3 } from '../../../iso'
import type { Step, Task } from './steps'

/*
 * Floor plan (world units, 1 = one tile):
 *
 *   main thread  x 0..3.8, y 0..3        getStore() readout  x 4.8..11, y 0..3
 *   timers lane (parked continuations)    x 0..11, y 4.2..6.6, slots at x 0.1 + 3.8·i
 *   done lane (finished requests)         x 0..11, y 7.6..9.4
 *
 * Every continuation rides on a slate plate printed with its request id (A or B). The plate is
 * the store: it travels with the continuation from the main thread to the timers and back.
 * Continuations keep their id across steps, so the plate visibly follows them.
 */
const COLS = 11
const ROWS = 9.6

const MAIN = { x: 0, y: 0, w: 3.8, d: 3 }
const STORE = { x: 4.8, y: 0, w: 6.2, d: 3 }
const TIMERS = { x: 0, y: 4.2, w: COLS, d: 2.4 }
const DONE = { x: 0, y: 7.6, w: COLS, d: 1.8 }

const PLATE = { w: 3.6, d: 2, h: 0.25 }
const BLOCK = { w: 2.6, d: 1.4, h: 0.6 }
const BLOCK_OFFSET = { x: 0.95, y: 0.3 }
const slotX = (i: number) => TIMERS.x + 0.1 + i * 3.8

/** Plate corner for a task on the main thread or in timer slot i. */
function plateAt(where: 'main' | number): Point3 {
  if (where === 'main') return { x: MAIN.x + 0.1, y: MAIN.y + 0.5, z: 0 }
  return { x: slotX(where), y: TIMERS.y + 0.2, z: 0 }
}

function Continuation({ task, at, running }: { task: Task; at: Point3; running: boolean }) {
  const blockAt = { x: at.x + BLOCK_OFFSET.x, y: at.y + BLOCK_OFFSET.y, z: PLATE.h }
  return (
    <g>
      {task.ctx ? (
        <IsoBlock at={at} {...PLATE} tone="neutral" enterFrom={{ x: 0, y: 0, z: 2 }} />
      ) : (
        <IsoPad x={at.x} y={at.y} w={PLATE.w} d={PLATE.d} tone="neutral" />
      )}
      <IsoBlock
        at={blockAt}
        {...BLOCK}
        tone={running ? 'stack' : 'macro'}
        label={task.label}
        active={running}
        enterFrom={{ x: 0, y: 0, z: 2 }}
        exitTo={{ x: 0, y: 0, z: 2.5 }}
      />
      {/* The request id sits on the plate's front-left corner, the one part the block never covers. */}
      {task.ctx && <PlateId id={task.ctx} at={at} />}
    </g>
  )
}

function PlateId({ id, at }: { id: string; at: Point3 }) {
  const p = toIso({ x: at.x + 0.2, y: at.y + PLATE.d - 0.3, z: PLATE.h })
  return (
    <motion.g
      initial={{ x: p.sx, y: p.sy, opacity: 0 }}
      animate={{ x: p.sx, y: p.sy, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 260, damping: 26 }}
    >
      <text
        transform={FLOOR_TEXT_X}
        fill={shades.neutral.ink}
        fontFamily="var(--font-mono)"
        fontSize={13}
        fontWeight={700}
      >
        {id}
      </text>
    </motion.g>
  )
}

export function Scene({ step }: { step: Step }) {
  const focus = new Set(step.focus ?? [])
  const placed: { task: Task; at: Point3; running: boolean }[] = [
    ...(step.running ? [{ task: step.running, at: plateAt('main'), running: true }] : []),
    ...step.waiting.map((task, i) => ({ task, at: plateAt(i), running: false })),
  ].sort((a, b) => depth(a.at) - depth(b.at))
  const store = step.store

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Running: ${step.running ? `${step.running.label} in request ${step.running.ctx ?? 'none'}` : 'nothing'}. getStore() returns ${
        store ? `{ id: '${store}' }` : 'undefined'
      }. Parked: ${step.waiting.map((t) => `${t.label} (${t.ctx})`).join(', ') || 'nothing'}. Done: ${step.done.join(', ') || 'none'}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />

      <IsoPad {...MAIN} tone="stack" label="main thread" active={focus.has('main')} />
      <IsoPad {...STORE} tone="micro" label="als.getStore()" active={focus.has('store')} />
      <IsoPad {...TIMERS} tone="macro" label="timers" active={focus.has('timers')} />
      <IsoPad {...DONE} tone="micro" label="finished" active={focus.has('done')} />

      {/* What getStore() would return on the main thread right now. */}
      <AnimatePresence>
        <IsoBlock
          key={`store-${store ?? 'none'}`}
          at={{ x: STORE.x + 0.6, y: STORE.y + 0.5, z: 0 }}
          w={5}
          d={2}
          h={0.45}
          tone={store ? 'micro' : 'neutral'}
          label={store ? `{ id: '${store}' }` : 'undefined'}
          enterFrom={{ x: 0, y: 0, z: 1.2 }}
          exitTo={{ x: 0, y: 0, z: 1.2 }}
        />
      </AnimatePresence>

      {/* Continuations, each on its context plate, painted back to front. */}
      <AnimatePresence>
        {placed.map(({ task, at, running }) => (
          <Continuation key={`task-${task.id}`} task={task} at={at} running={running} />
        ))}
      </AnimatePresence>

      {/* Finished requests. */}
      <AnimatePresence>
        {step.done.map((ctx, i) => (
          <IsoBlock
            key={`done-${ctx}`}
            at={{ x: DONE.x + 0.3 + i * 3.2, y: DONE.y + 0.3, z: 0 }}
            w={2.8}
            d={1.2}
            h={0.3}
            tone="micro"
            label={`${ctx} done`}
            labelOn="top"
            enterFrom={{ x: 0, y: -3, z: 1.5 }}
          />
        ))}
      </AnimatePresence>
    </svg>
  )
}
