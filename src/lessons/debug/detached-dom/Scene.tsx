import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoLink, IsoPad, IsoRing, shades, viewBoxFor, type ShadeName } from '../../../iso'
import type { ListTone, Step } from './steps'

/*
 * Floor plan (world units), 13 × 5. Three zones on the back rows, left to right, and the GC plate in front:
 *
 *   document   pad x 0.3 .. 4.3   y 0.3 .. 3.3   lists while they are in the page
 *   detached   pad x 4.8 .. 8.8   y 0.3 .. 3.3   removed lists, until the GC frees them
 *   app state  pad x 9.3 .. 12.6  y 0.3 .. 3.3   the state object with its selected field
 *   GC         plate x 4.8 .. 8.8 y 3.8 .. 4.8
 *
 * Each list is a block (list a at the back, list b in front). Row 500 of list a is a small block on the back half of
 * its top, so it moves with its list and never covers the list's front label. A list keeps its id when it moves from
 * document to detached, so it slides across.
 */
const COLS = 13
const ROWS = 5
const ZONE = { page: 0.3, detached: 4.8 }
const ROW_Y = { a: 0.6, b: 2.3 }
const LIST = { w: 3.4, d: 1, h: 0.45 }
const LI = { dx: 1.7, w: 1.6, d: 0.6, h: 0.35 }
const STATE = { x: 9.6, y: 0.6, w: 2.7, d: 1 }

const TONE: Record<ListTone, ShadeName> = { page: 'macro', detached: 'neutral', kept: 'webapi', focus: 'stack' }
const LI_TONE: Record<'rest' | 'focus' | 'held', ShadeName> = { rest: 'macro', focus: 'stack', held: 'webapi' }

export function Scene({ step }: { step: Step }) {
  const { lists, li, selected, gc } = step
  const a = lists.a
  const liAt = a && { x: ZONE[a.where] + 0.3 + LI.dx, y: ROW_Y.a, z: LIST.h }

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2)}
      className="h-auto w-full"
      role="img"
      aria-label={`list a: ${a ? `${a.where}, ${a.tone}` : 'freed'}. list b: ${
        lists.b ? `${lists.b.where}, ${lists.b.tone}` : 'freed'
      }.${selected ? ' state.selected points at row 500 of list a.' : ''}${gc === 'ran' ? ' A GC has run.' : ''}`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={0.3} y={0.3} w={4} d={3} tone="macro" label="document" active={a?.where === 'page'} />
      <IsoPad x={4.8} y={0.3} w={4} d={3} tone="neutral" label="detached" active={a?.where === 'detached'} />
      <IsoPad x={9.3} y={0.3} w={3.3} d={3} tone="neutral" label="app state" active={selected} />

      <AnimatePresence>
        {(['a', 'b'] as const).map((id) => {
          const l = lists[id]
          return l ? (
            <IsoBlock
              key={`list-${id}`}
              at={{ x: ZONE[l.where] + 0.3, y: ROW_Y[id], z: 0 }}
              w={LIST.w}
              d={LIST.d}
              h={LIST.h}
              tone={TONE[l.tone]}
              label={`ul ${id} · 1000 li`}
              active={l.tone === 'focus'}
              exitTo={{ x: 0, y: 0, z: 1.5 }}
            />
          ) : null
        })}
      </AnimatePresence>

      <AnimatePresence>
        {liAt && li && (
          <IsoBlock
            key="li-500"
            at={liAt}
            w={LI.w}
            d={LI.d}
            h={LI.h}
            tone={LI_TONE[li]}
            label="li 500"
            labelOn="top"
            active={li === 'focus'}
            exitTo={{ x: 0, y: 0, z: 1.5 }}
          />
        )}
      </AnimatePresence>

      <IsoBlock
        at={{ x: STATE.x, y: STATE.y, z: 0 }}
        w={STATE.w}
        d={STATE.d}
        h={0.5}
        tone={selected ? (li === 'held' ? 'webapi' : 'macro') : 'neutral'}
        label={selected ? 'selected' : 'null'}
      />

      {/* state.selected → row 500, drawn over the blocks so it stays visible. */}
      <AnimatePresence>
        {selected && liAt && (
          <IsoLink
            key="selected"
            from={{ x: STATE.x, y: STATE.y + STATE.d / 2, z: 0.5 }}
            to={{ x: liAt.x + LI.w, y: liAt.y + LI.d / 2, z: liAt.z + LI.h }}
            color={li === 'held' ? shades.webapi.left : shades.stack.top}
            active
          />
        )}
      </AnimatePresence>

      {gc && (
        <IsoBlock
          at={{ x: 4.8, y: 3.8, z: 0 }}
          w={4}
          d={1}
          h={0.15}
          tone={gc === 'ran' ? 'micro' : 'stack'}
          label={gc === 'ran' ? 'a GC has run' : 'allocating…'}
          labelOn="top"
        />
      )}
      {gc === 'probe' && <IsoRing cx={6.8} cy={4.3} r={1.1} spinning tone="loop" />}
    </svg>
  )
}
