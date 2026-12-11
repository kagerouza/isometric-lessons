import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoLink, IsoPad, shades, viewBoxFor, type ShadeName } from '../../../iso'
import type { FiberId, FiberState, Step } from './steps'

/*
 * Floor plan (world units). Two zones side by side. The fiber tree is drawn like a file tree: one
 * thin plate per fiber, one row per fiber in depth-first order (each row further forward, +y), indented
 * along +x by depth, with L-shaped connectors. Each host fiber's DOM node sits on the same row in the
 * DOM zone, joined by a dashed line.
 *
 *   fiber zone   x 0.2..5.6, y 0.2..7.7     row i at y = 0.5 + 1.2 i, x = 0.5 + 0.6 · depth, plate 3 × 0.9
 *   DOM zone     x 6.0..9.4, y 0.2..7.7     plates x 6.2..9.2 on their fiber's row
 *   floor        9.6 × 9 (room in front for the zone labels)
 */
const COLS = 9.6
const ROWS = 9
const FIBER = { w: 3, d: 0.9, h: 0.3 }
const DOM = { w: 3, d: 0.9, h: 0.25 }
const FIBER_ZONE = { x: 0.2, y: 0.2, w: 5.4, d: 7.5 }
const DOM_ZONE = { x: 6.0, y: 0.2, w: 3.4, d: 7.5 }
const DOM_X = 6.2

const ROW: Record<FiberId, number> = { app: 0, div: 1, title: 2, h1: 3, p: 4, button: 5 }
const DEPTH: Record<FiberId, number> = { app: 0, div: 1, title: 2, h1: 3, p: 2, button: 2 }
const PARENT: Partial<Record<FiberId, FiberId>> = { div: 'app', title: 'div', h1: 'title', p: 'div', button: 'div' }
const LABEL: Record<FiberId, string> = { app: 'App', div: 'div', title: 'Title', h1: 'h1', p: 'p', button: 'button' }
const ORDER: FiberId[] = ['app', 'div', 'title', 'h1', 'p', 'button']

const rowY = (id: FiberId) => 0.5 + ROW[id] * 1.2
const fiberX = (id: FiberId) => 0.5 + DEPTH[id] * 0.6
const midY = (id: FiberId) => rowY(id) + FIBER.d / 2

const toneOf: Record<FiberState, ShadeName> = {
  idle: 'neutral',
  render: 'stack',
  done: 'macro',
  same: 'micro',
  change: 'stack',
  dirty: 'webapi',
}

export function Scene({ step }: { step: Step }) {
  const { fibers, dom, phase } = step
  const present = ORDER.filter((id) => fibers[id])
  const edgeColor = shades.neutral.edge

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 1.5)}
      className="h-auto w-full"
      role="img"
      aria-label={`Phase: ${phase}. Fibers: ${present.map((id) => `${LABEL[id]} ${fibers[id]}`).join(', ') || 'none'}. DOM: ${
        dom.map((d) => d.text).join(', ') || 'empty'
      }.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad {...FIBER_ZONE} tone={phase === 'render' ? 'stack' : 'neutral'} label="render: fibers" active={phase === 'render'} />
      <IsoPad {...DOM_ZONE} tone={phase === 'commit' ? 'stack' : 'neutral'} label="commit: DOM" active={phase === 'commit'} />

      {/* Connectors first so the plates cover their ends. */}
      <AnimatePresence>
        {present
          .filter((id) => PARENT[id] && fibers[PARENT[id]!])
          .flatMap((id) => {
            const parent = PARENT[id]!
            const elbow = { x: fiberX(parent) + 0.3, y: midY(id) }
            return [
              <IsoLink key={`v-${id}`} from={{ x: fiberX(parent) + 0.3, y: rowY(parent) + FIBER.d }} to={elbow} color={edgeColor} />,
              <IsoLink key={`h-${id}`} from={elbow} to={{ x: fiberX(id), y: midY(id) }} color={edgeColor} />,
            ]
          })}
        {dom.map((d) => (
          <IsoLink
            key={`dom-edge-${d.id}`}
            from={{ x: fiberX(d.id) + FIBER.w, y: midY(d.id) }}
            to={{ x: DOM_X, y: midY(d.id) }}
            color={d.flash ? shades.stack.top : edgeColor}
            active={d.flash}
            dashed
          />
        ))}
      </AnimatePresence>

      {/* Rows are ordered back to front already. */}
      <AnimatePresence>
        {present.map((id) => {
          const s = fibers[id]!
          return (
            <IsoBlock
              key={`fiber-${id}`}
              at={{ x: fiberX(id), y: rowY(id), z: 0 }}
              {...FIBER}
              tone={toneOf[s]}
              label={s === 'change' ? `${LABEL[id]} · update` : LABEL[id]}
              labelOn="top"
              active={s === 'render' || s === 'change' || s === 'dirty'}
              enterFrom={{ x: -1, y: 0, z: 1.5 }}
            />
          )
        })}
      </AnimatePresence>

      <AnimatePresence>
        {dom.map((d) => (
          <IsoBlock
            key={`dom-${d.id}`}
            at={{ x: DOM_X, y: rowY(d.id), z: 0 }}
            {...DOM}
            tone={d.flash ? 'stack' : 'neutral'}
            label={d.text}
            labelOn="top"
            active={d.flash}
            enterFrom={{ x: -2, y: 0, z: 1 }}
          />
        ))}
      </AnimatePresence>
    </svg>
  )
}
