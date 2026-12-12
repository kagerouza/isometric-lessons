import { AnimatePresence } from 'motion/react'
import { IsoArrow, IsoBlock, IsoGrid, IsoPad, shades, viewBoxFor, type Point3, type ShadeName } from '../../../iso'
import type { EntryState, ModId, Step } from './steps'

/*
 * Floor plan (world units, 1 = one tile):
 *
 *   call stack       x 0..3.2,  y 0..3.2    one wrapper call per module body that is running
 *   module wrapper   x 0..3.2,  y 4.2..8.2  the five parameters as plates, y 4.35 + i·0.75
 *   require.cache    x 4.2..11, y 0..8.2    one row per module, row i at y 0.35 + i·2:
 *                                           file block x 4.4 (w 2.6) · exports plate x 7.2 (w 3.6)
 */
const COLS = 11
const ROWS = 9

const STACK = { x: 0, y: 0, w: 3.2, d: 3.2 }
const WRAP = { x: 0, y: 4.2, w: 3.2, d: 4 }
const CACHE = { x: 4.2, y: 0, w: 6.8, d: 8.2 }

const FRAME_H = 0.55
const FRAME_GAP = 0.1
const ARGS = ['exports', 'require', 'module', '__filename', '__dirname']
const ROW: Record<ModId, number> = { main: 0, a: 1, b: 2, c: 3 }
const rowY = (id: ModId) => CACHE.y + 0.35 + ROW[id] * 2
const FILE = { x: 4.4, w: 2.6, d: 1.3, h: 0.6 }
const EXP = { x: 7.2, w: 3.6, d: 1.3, h: 0.3 }

const toneOf: Record<EntryState, ShadeName> = { loading: 'macro', loaded: 'micro', hit: 'stack' }

function anchor(zone: 'stack' | ModId, step: Step): Point3 {
  if (zone === 'stack') return { x: STACK.x + 1.6, y: STACK.y + 1.6, z: step.stack.length * (FRAME_H + FRAME_GAP) }
  return { x: EXP.x + EXP.w / 2, y: rowY(zone) + EXP.d / 2, z: EXP.h }
}

export function Scene({ step, stepIndex }: { step: Step; stepIndex: number }) {
  const top = step.stack.length - 1
  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 3)}
      className="h-auto w-full"
      role="img"
      aria-label={`CommonJS loader. Running: ${step.stack.map((f) => f.label).join(' > ')}. require.cache: ${step.cache
        .map((c) => `${c.file} ${c.state}, exports ${c.exports}`)
        .join('; ')}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />

      <IsoPad {...STACK} tone="stack" label="call stack" active />
      <IsoPad {...CACHE} tone="micro" label="require.cache" active={!!step.arrow} />
      <IsoPad {...WRAP} tone="neutral" label="module wrapper" active={!!step.wrapper} />

      {/* Wrapper parameters of the module that is running. */}
      {ARGS.map((arg, i) => {
        const rebound = arg === 'exports' && step.exportsRebound
        return (
          <IsoBlock
            key={`arg-${arg}`}
            at={{ x: WRAP.x + 0.1, y: WRAP.y + 0.15 + i * 0.75, z: 0 }}
            w={3}
            d={0.6}
            h={0.12}
            tone={step.wrapper ? 'stack' : 'neutral'}
            label={rebound ? step.exportsRebound : arg}
            labelOn="top"
            active={!!rebound}
          />
        )
      })}

      {/* Wrapper calls on the stack: the top one is running. */}
      <AnimatePresence>
        {step.stack.map((f, i) => (
          <IsoBlock
            key={`stack-${f.id}`}
            at={{ x: STACK.x + 0.1, y: STACK.y + 0.1, z: i * (FRAME_H + FRAME_GAP) }}
            w={3}
            d={3}
            h={FRAME_H}
            tone={i === top ? 'stack' : 'neutral'}
            label={f.label}
            active={i === top}
            enterFrom={{ x: 3, y: 0, z: 2 }}
            exitTo={{ x: 3, y: 0, z: 2 }}
          />
        ))}
      </AnimatePresence>

      {/* require.cache rows, back to front: file block, then the exports object it hands out. */}
      <AnimatePresence>
        {step.cache.flatMap((c) => [
          <IsoBlock
            key={`file-${c.id}`}
            at={{ x: FILE.x, y: rowY(c.id), z: 0 }}
            w={FILE.w}
            d={FILE.d}
            h={FILE.h}
            tone={toneOf[c.state]}
            label={c.file}
            active={c.state === 'hit'}
            enterFrom={{ x: -3, y: 0, z: 2 }}
          />,
          <IsoBlock
            key={`exp-${c.id}-${c.obj}`}
            at={{ x: EXP.x, y: rowY(c.id), z: 0 }}
            w={EXP.w}
            d={EXP.d}
            h={EXP.h}
            tone={toneOf[c.state]}
            label={c.exports}
            labelOn="top"
            active={c.state === 'hit'}
            enterFrom={{ x: 0, y: 0, z: 2 }}
            exitTo={{ x: 2, y: 0, z: 1.5 }}
          />,
        ])}
      </AnimatePresence>

      <AnimatePresence>
        {step.arrow && (
          <IsoArrow
            key={`arrow-${stepIndex}`}
            from={anchor(step.arrow.from, step)}
            to={anchor(step.arrow.to, step)}
            color={step.arrow.to === 'stack' ? shades.micro.top : shades.stack.top}
          />
        )}
      </AnimatePresence>
    </svg>
  )
}
