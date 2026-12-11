import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoLink, shades, viewBoxFor, type ShadeName } from '../../../iso'
import type { LevelState, Step } from './steps'

/*
 * Floor plan (world units). Recursion as a tower: each nesting level is a plate stacked on the
 * one before it (z + 0.8 per level), so going deeper means going up. The plate in front names
 * what is being evaluated; the block to its right is the final type (or the error).
 *
 *   tower       centre (3.6, 3.0), w 5, levels at z = 0, 0.8, 1.6, 2.4
 *   head plate  centre (3.6, 6.8), w 5
 *   result      centre (8.4, 5.6), w 3.6
 */
const COLS = 10.6
const ROWS = 7.8
const LEVEL = { w: 5, d: 2, h: 0.5 }
const RISE = 0.8
const TOWER = { x: 3.6, y: 3.0 }
const HEAD = { x: 3.6, y: 6.8 }
const HEAD_PLATE = { w: 5, d: 1.2, h: 0.25 }
const RESULT = { x: 8.4, y: 5.6 }
const RESULT_BLOCK = { w: 3.6, d: 1.4, h: 0.6 }

const toneOf: Record<LevelState, ShadeName> = {
  in: 'macro',
  focus: 'stack',
  result: 'micro',
  error: 'webapi',
  lazy: 'neutral',
}

const corner = (c: { x: number; y: number }, s: { w: number; d: number }, z = 0) => ({ x: c.x - s.w / 2, y: c.y - s.d / 2, z })

export function Scene({ step }: { step: Step }) {
  const { levels, result } = step

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 3.4)}
      className="h-auto w-full"
      role="img"
      aria-label={`${step.head}. Levels, outermost first: ${levels.map((v) => `${v.label} (${v.state})`).join(', ')}.${
        result ? ` Result: ${result.label}.` : ''
      }`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />

      <AnimatePresence>
        {result && (
          <IsoLink
            key="link-result"
            from={{ ...TOWER, z: 0 }}
            to={{ ...RESULT, z: 0 }}
            color={shades[toneOf[result.state]].left}
            dashed
          />
        )}
      </AnimatePresence>

      {/* Bottom level first: each one is painted over the one below it. */}
      <AnimatePresence>
        {levels.map((level, i) => (
          <IsoBlock
            key={`level-${level.id}`}
            at={corner(TOWER, LEVEL, i * RISE)}
            {...LEVEL}
            tone={toneOf[level.state]}
            label={level.label}
            enterFrom={{ x: 0, y: 0, z: 1.2 }}
            exitTo={{ x: 0, y: 0, z: 1.2 }}
            active={level.state === 'focus' || level.state === 'error'}
          />
        ))}
      </AnimatePresence>

      <IsoBlock at={corner(HEAD, HEAD_PLATE)} {...HEAD_PLATE} tone="stack" label={step.head} labelOn="top" />

      <AnimatePresence>
        {result && (
          <IsoBlock
            key="result"
            at={corner(RESULT, RESULT_BLOCK)}
            {...RESULT_BLOCK}
            tone={toneOf[result.state]}
            label={result.label}
            enterFrom={{ x: -3, y: -1, z: 1 }}
          />
        )}
      </AnimatePresence>
    </svg>
  )
}
