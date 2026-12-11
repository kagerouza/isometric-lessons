import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoLink, shades, viewBoxFor, type ShadeName } from '../../../iso'
import type { DomId, ElId, ElState, Step } from './steps'

/*
 * Floor plan (world units). The element tree is a single chain here (App > main > Greeting > h1),
 * so each level simply sits further forward (larger x + y) and the chain reads top-down on screen.
 * DOM nodes sit to the right of the host element that produced them, at about the same height.
 *
 *   element blocks   centres (2.2, 1.4) / (3.4, 3.2) / (4.6, 5.0) / (5.8, 6.8)   w 3, d 1.6
 *   DOM plates       host element centre + (3.4, -1.4): <main> (6.8, 1.8), <h1> (9.2, 5.4)
 *   floor            11 × 8
 */
const COLS = 11
const ROWS = 8
const BLOCK = { w: 3, d: 1.6, h: 0.7 }
const PLATE = { w: 3.2, d: 1.6, h: 0.25 }

const CENTRE: Record<ElId, { x: number; y: number }> = {
  app: { x: 2.2, y: 1.4 },
  main: { x: 3.4, y: 3.2 },
  greeting: { x: 4.6, y: 5.0 },
  h1: { x: 5.8, y: 6.8 },
}
const PARENT: Partial<Record<ElId, ElId>> = { main: 'app', greeting: 'main', h1: 'greeting' }
const DOM_SHIFT = { x: 3.4, y: -1.4 }

const corner = (c: { x: number; y: number }, s: { w: number; d: number }) => ({ x: c.x - s.w / 2, y: c.y - s.d / 2, z: 0 })
const domCentre = (id: DomId) => ({ x: CENTRE[id].x + DOM_SHIFT.x, y: CENTRE[id].y + DOM_SHIFT.y })
const centre = (id: ElId) => ({ ...CENTRE[id], z: 0 })

const toneOf: Record<ElState, ShadeName> = {
  idle: 'neutral',
  render: 'stack',
  done: 'macro',
  dirty: 'webapi',
}

export function Scene({ step }: { step: Step }) {
  const { els, dom } = step
  const has = new Set(els.map((e) => e.id))

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Element tree: ${els.map((e) => `${e.label} (${e.state})`).join(', ') || 'empty'}. DOM: ${
        dom.map((d) => d.text).join(', ') || 'empty'
      }.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />

      {/* Links first so the blocks cover their ends. */}
      <AnimatePresence>
        {els
          .filter((e) => PARENT[e.id] && has.has(PARENT[e.id]!))
          .map((e) => (
            <IsoLink
              key={`edge-${e.id}`}
              from={centre(PARENT[e.id]!)}
              to={centre(e.id)}
              color={e.state === 'render' ? shades.stack.top : shades.neutral.edge}
              active={e.state === 'render'}
            />
          ))}
        {dom.map((d) => (
          <IsoLink key={`dom-edge-${d.id}`} from={centre(d.id)} to={{ ...domCentre(d.id), z: 0 }} color={shades.neutral.edge} dashed />
        ))}
      </AnimatePresence>

      {/* The chain is already ordered back to front. A new generation is a new object: the old one leaves. */}
      <AnimatePresence>
        {els.map((e) => (
          <IsoBlock
            key={`el-${e.id}-${e.gen}`}
            at={corner(CENTRE[e.id], BLOCK)}
            {...BLOCK}
            tone={toneOf[e.state]}
            label={e.label}
            active={e.state === 'render' || e.state === 'dirty'}
            enterFrom={{ x: 0, y: 0, z: 2 }}
            exitTo={{ x: -2, y: 0, z: 1 }}
          />
        ))}
      </AnimatePresence>

      <AnimatePresence>
        {dom.map((d) => (
          <IsoBlock
            key={`dom-${d.id}`}
            at={corner(domCentre(d.id), PLATE)}
            {...PLATE}
            tone={d.flash ? 'stack' : 'neutral'}
            label={d.text}
            labelOn="top"
            active={d.flash}
            enterFrom={{ x: -2, y: 1, z: 1 }}
          />
        ))}
      </AnimatePresence>
    </svg>
  )
}
