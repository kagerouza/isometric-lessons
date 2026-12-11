import { AnimatePresence } from 'motion/react'
import { IsoArrow, IsoBlock, IsoGrid, IsoPad, depth, shades, viewBoxFor, type Point3, type ShadeName } from '../../iso'
import type { Mark, ObjId, RefId, RootId, Step } from './steps'
import { WeakArrow } from './WeakArrow'

/*
 * Floor plan (world units):
 *
 *   roots   x 0..3.4,  y 0..6.6   (rows: current, history, meta, next, open() frame)
 *   heap    x 4.4..11, y 0..7.4
 *             column x 4.8: Map (y 0.5), WeakMap (y 3.0), draft (y 5.6)
 *             column x 8.4: Ada (y 0.5), Ada's { seen } (y 2.2), Bob (y 3.9), Bob's { seen } (y 5.6)
 */
const COLS = 11
const ROWS = 8.2

const ROOTS = { x: 0, y: 0, w: 3.4, d: 6.6 }
const HEAP = { x: 4.4, y: 0, w: 6.6, d: 7.4 }
const ROOT_ROW: Record<RootId, number> = { current: 0.4, history: 1.6, meta: 2.8, next: 4.0, frame: 5.2 }
const OBJ = { w: 2.2, d: 1.2, h: 0.6 }

const objAt: Record<ObjId, { x: number; y: number }> = {
  map: { x: 4.8, y: 0.5 },
  wmap: { x: 4.8, y: 3.0 },
  draft: { x: 4.8, y: 5.6 },
  ada: { x: 8.4, y: 0.5 },
  seenA: { x: 8.4, y: 2.2 },
  bob: { x: 8.4, y: 3.9 },
  seenB: { x: 8.4, y: 5.6 },
}
const objLabel: Record<ObjId, string> = {
  map: 'Map',
  wmap: 'WeakMap',
  draft: 'draft {}',
  ada: '{ Ada }',
  seenA: '{ seen }',
  bob: '{ Bob }',
  seenB: '{ seen }',
}

const refEnds: Record<RefId, [RootId | ObjId, ObjId, 'root' | 'strong' | 'weak']> = {
  'current-ada': ['current', 'ada', 'root'],
  'history-map': ['history', 'map', 'root'],
  'meta-wmap': ['meta', 'wmap', 'root'],
  'frame-ada': ['frame', 'ada', 'root'],
  'frame-draft': ['frame', 'draft', 'root'],
  'next-bob': ['next', 'bob', 'root'],
  'map-ada': ['map', 'ada', 'strong'],
  'wmap-ada': ['wmap', 'ada', 'weak'],
  'wmap-seenA': ['wmap', 'seenA', 'weak'],
  'wmap-bob': ['wmap', 'bob', 'weak'],
  'wmap-seenB': ['wmap', 'seenB', 'weak'],
}

const markTone = (mark?: Mark): ShadeName => (mark === 'marked' ? 'micro' : mark === 'garbage' ? 'webapi' : 'neutral')

function anchor(id: RootId | ObjId): Point3 {
  if (id in ROOT_ROW) return { x: ROOTS.x + 3.1, y: ROOT_ROW[id as RootId] + 0.5, z: 0.4 }
  const p = objAt[id as ObjId]
  return { x: p.x + OBJ.w / 2, y: p.y + OBJ.d / 2, z: OBJ.h }
}

export function Scene({ step }: { step: Step }) {
  const marks = new Map(step.objs.map((o) => [o.id, o.mark]))
  const objs = [...step.objs].sort((a, b) => depth(objAt[a.id]) - depth(objAt[b.id]))

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.5)}
      className="h-auto w-full"
      role="img"
      aria-label={`Garbage collection scene. Roots: ${step.roots.map((r) => r.label).join(', ')}. Heap: ${step.objs
        .map((o) => `${objLabel[o.id]}${o.mark ? ` (${o.mark})` : ''}`)
        .join(', ')}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad {...ROOTS} tone="macro" label="roots" active={step.phase === 'mark'} />
      <IsoPad {...HEAP} tone="neutral" label="heap" active={!!step.phase} />

      <AnimatePresence>
        {step.roots.map((r) => (
          <IsoBlock
            key={`root-${r.id}`}
            at={{ x: ROOTS.x + 0.2, y: ROOT_ROW[r.id], z: 0 }}
            w={3}
            d={1}
            h={r.id === 'frame' ? 0.5 : 0.35}
            tone={r.id === 'frame' ? 'stack' : r.live ? 'macro' : 'neutral'}
            label={r.label}
            labelOn="top"
            active={step.changed === r.id}
            enterFrom={{ x: 0, y: 0, z: 2 }}
          />
        ))}
      </AnimatePresence>

      <AnimatePresence>
        {objs.map((o) => (
          <IsoBlock
            key={`heap-${o.id}`}
            at={{ ...objAt[o.id], z: 0 }}
            {...OBJ}
            tone={markTone(o.mark)}
            label={objLabel[o.id]}
            active={step.changed === o.id}
            enterFrom={{ x: 0, y: 0, z: 2 }}
            exitTo={{ x: 0, y: 0, z: -0.6 }}
          />
        ))}
      </AnimatePresence>

      <AnimatePresence>
        {step.refs.map((r) => {
          const [from, to, kind] = refEnds[r]
          const traversed = step.phase === 'mark' && kind !== 'weak' && (kind === 'root' || marks.get(from as ObjId) === 'marked') && marks.get(to) === 'marked'
          const color = traversed ? shades.micro.left : kind === 'root' ? shades.macro.left : shades.neutral.ink
          return kind === 'weak' ? (
            <WeakArrow key={`ref-${r}`} from={anchor(from)} to={anchor(to)} color={shades.neutral.ink} arc={1} />
          ) : (
            <IsoArrow key={`ref-${r}-${traversed ? 'm' : 'n'}`} from={anchor(from)} to={anchor(to)} color={color} arc={1.4} />
          )
        })}
      </AnimatePresence>
    </svg>
  )
}
