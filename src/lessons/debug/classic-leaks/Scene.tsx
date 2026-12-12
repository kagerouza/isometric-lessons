import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoLink, IsoPad, shades, viewBoxFor } from '../../../iso'
import type { ColId, Step } from './steps'

/*
 * Floor plan (world units), 14 × 9. One column per call to check(). Columns step (+2.8, −1.0) so they read almost
 * level on screen and their x ranges never overlap. In each column, back to front:
 *
 *   column c     bx = 0.3 + 2.8c, by = 0.3 + 1.0(4 − c), width 2.4, pad depth 4.5
 *     holder     y by + 0.2 .. + 1.2   the long-lived thing (emitter, timer list, array, Map)
 *     page       y by + 1.7 .. + 2.7   the short-lived page; linked to its holder while held
 *     result     y by + 3.2 .. + 4.2   thin plate: what the WeakRef reported after gc()
 */
const COLS = 14
const ROWS = 9
const ORDER: ColId[] = ['none', 'listener', 'timer', 'closure', 'cache']
const NAME: Record<ColId, string> = {
  none: 'nothing',
  listener: 'listener',
  timer: 'timer',
  closure: 'closure',
  cache: 'cache',
}
const HOLDER: Partial<Record<ColId, string>> = {
  listener: 'bus',
  timer: 'timers',
  closure: 'later[]',
  cache: 'cache Map',
}
const BX = (c: ColId) => 0.3 + ORDER.indexOf(c) * 2.8
const BY = (c: ColId) => 0.3 + (4 - ORDER.indexOf(c)) * 1.0
const W = 2.4

export function Scene({ step }: { step: Step }) {
  const { cols, focus, holders } = step

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2)}
      className="h-auto w-full"
      role="img"
      aria-label={ORDER.map((c) => {
        const col = cols[c]
        return `${NAME[c]}: ${col?.page ? 'page held' : 'no page'}${col?.result ? `, ${col.result}` : ''}`
      }).join('. ')}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      {ORDER.map((c) => (
        <IsoPad key={`pad-${c}`} x={BX(c)} y={BY(c)} w={W} d={4.5} tone="neutral" label={NAME[c]} active={c === focus} />
      ))}

      {ORDER.map((c) => {
        const col = cols[c]
        const holder = HOLDER[c]
        const mid = BX(c) + W / 2
        return (
          <g key={`col-${c}`}>
            <AnimatePresence>
              {holder && col?.page && (
                <IsoLink
                  key={`link-${c}`}
                  from={{ x: mid, y: BY(c) + 0.7, z: 0 }}
                  to={{ x: mid, y: BY(c) + 2.2, z: 0 }}
                  color={col.page === 'new' ? shades.stack.top : shades.webapi.left}
                  active
                />
              )}
            </AnimatePresence>
            {holder && (
              <IsoBlock
                at={{ x: BX(c), y: BY(c) + 0.2, z: 0 }}
                w={W}
                d={1}
                h={0.6}
                tone={holders ? 'stack' : 'macro'}
                label={holder}
                active={holders}
              />
            )}
            <AnimatePresence>
              {col?.page && (
                <IsoBlock
                  key={`page-${c}`}
                  at={{ x: BX(c), y: BY(c) + 1.7, z: 0 }}
                  w={W}
                  d={1}
                  h={0.4}
                  tone={col.page === 'new' ? 'stack' : 'webapi'}
                  label="page"
                  active={col.page === 'new'}
                  enterFrom={{ x: 0, y: 0, z: 1.2 }}
                  exitTo={{ x: 0, y: 0, z: 1.5 }}
                />
              )}
            </AnimatePresence>
            <AnimatePresence>
              {col?.result && (
                <IsoBlock
                  key={`result-${c}`}
                  at={{ x: BX(c), y: BY(c) + 3.2, z: 0 }}
                  w={W}
                  d={1}
                  h={0.15}
                  tone={col.result === 'kept' ? 'webapi' : 'micro'}
                  label={col.result}
                  labelOn="top"
                  enterFrom={{ x: 0, y: 0, z: 0.8 }}
                />
              )}
            </AnimatePresence>
          </g>
        )
      })}
    </svg>
  )
}
