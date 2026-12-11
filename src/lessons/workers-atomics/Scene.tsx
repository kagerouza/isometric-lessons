import { AnimatePresence, motion } from 'motion/react'
import { IsoArrow, IsoBlock, IsoGrid, IsoPad, IsoRing, shades, viewBoxFor, type Point3 } from '../../iso'
import type { Step, ThreadId } from './steps'

/*
 * Floor plan (world units):
 *
 *   main thread    x 0..3.4,   y 0..3.4
 *   worker 1       x 4..7.4,   y 0..3.4
 *   worker 2       x 8..11.4,  y 0..3.4
 *     each: event-loop ring at (+0.9, +0.9), "what it is doing" block at (+0.3, +1.9)
 *   shared memory  x 2..10,    y 5..7.6   (cells [0] at x 2.3, [1] at x 6.2)
 */
const COLS = 11.4
const ROWS = 8.5

const THREAD = { w: 3.4, d: 3.4 }
const threadX: Record<ThreadId, number> = { main: 0, w1: 4, w2: 8 }
const threadName: Record<ThreadId, string> = { main: 'main thread', w1: 'worker 1', w2: 'worker 2' }
const ids: ThreadId[] = ['main', 'w1', 'w2']
const BLOCK = { w: 2.8, d: 1.1, h: 0.5 }

const MEM = { x: 2, y: 5, w: 8, d: 2.6 }
const CELL = { w: 3.6, d: 1.6, h: 0.6 }
const cellX = { c0: 2.3, c1: 6.2 }

const anchor = (to: 'c0' | 'c1' | 'w1' | 'w2' | 'mem' | ThreadId): Point3 => {
  if (to === 'c0' || to === 'c1') return { x: cellX[to] + CELL.w / 2, y: MEM.y + 0.4 + CELL.d / 2, z: CELL.h }
  if (to === 'mem') return { x: MEM.x + MEM.w / 2, y: MEM.y + 0.2, z: 0.1 }
  return { x: threadX[to] + 0.3 + BLOCK.w / 2, y: 1.9 + BLOCK.d / 2, z: BLOCK.h }
}

export function Scene({ step }: { step: Step }) {
  const m = step.mem

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.6)}
      className="h-auto w-full"
      role="img"
      aria-label={`${ids
        .filter((id) => step.threads[id])
        .map((id) => `${threadName[id]}: ${step.threads[id]?.doing ?? 'idle'}`)
        .join('; ')}.${m ? ` Shared memory: ${m.c0}, ${m.c1}.` : ''}`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />

      {ids.map((id) => {
        const t = step.threads[id]
        return (
          <AnimatePresence key={`pad-${id}`}>
            {t && (
              <motion.g initial={{ opacity: 0 }} animate={{ opacity: t.exited ? 0.55 : 1 }} exit={{ opacity: 0 }}>
                <IsoPad
                  x={threadX[id]}
                  y={0}
                  {...THREAD}
                  tone="neutral"
                  label={threadName[id]}
                  active={!!t.doing && t.tone !== 'neutral'}
                />
                <IsoRing cx={threadX[id] + 0.9} cy={0.9} r={0.6} spinning={t.loop} />
              </motion.g>
            )}
          </AnimatePresence>
        )
      })}

      <AnimatePresence>
        {m && (
          <motion.g key="mem-pad" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <IsoPad {...MEM} tone="macro" label="SharedArrayBuffer · 8 bytes" active />
          </motion.g>
        )}
      </AnimatePresence>

      {/* What each thread is doing */}
      <AnimatePresence>
        {ids.map((id) => {
          const t = step.threads[id]
          if (!t?.doing) return null
          return (
            <IsoBlock
              key={`thread-${id}`}
              at={{ x: threadX[id] + 0.3, y: 1.9, z: 0 }}
              {...BLOCK}
              tone={t.tone ?? 'neutral'}
              label={t.doing}
              active={t.tone !== 'neutral'}
            />
          )
        })}
      </AnimatePresence>

      {/* The two shared Int32 cells */}
      <AnimatePresence>
        {m && (
          <IsoBlock
            key="cell-0"
            at={{ x: cellX.c0, y: MEM.y + 0.4, z: 0 }}
            {...CELL}
            tone={m.t0 ?? 'macro'}
            label={m.c0}
            active={!!m.t0 && step.arrows?.some((a) => a.to === 'c0')}
          />
        )}
        {m && (
          <IsoBlock
            key="cell-1"
            at={{ x: cellX.c1, y: MEM.y + 0.4, z: 0 }}
            {...CELL}
            tone={m.t1 ?? 'macro'}
            label={m.c1}
            active={!!m.t1 && step.arrows?.some((a) => a.to === 'c1')}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {step.arrows?.map((a) => (
          <IsoArrow
            key={`arrow-${a.from}-${a.to}-${a.tone}`}
            from={anchor(a.from)}
            to={anchor(a.to)}
            color={a.tone === 'neutral' ? shades.neutral.edge : shades[a.tone].top}
            arc={a.to === 'w1' || a.to === 'w2' ? 1 : 1.6}
          />
        ))}
      </AnimatePresence>
    </svg>
  )
}
