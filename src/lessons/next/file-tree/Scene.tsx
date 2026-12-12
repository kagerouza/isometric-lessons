import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoLink, IsoPad, IsoRing, shades, viewBoxFor, type ShadeName } from '../../../iso'
import type { FileId, NodeId, NodeState, Step } from './steps'

/*
 * Floor plan (world units), 17 × 8. Files on the left, the tree they produce on the right.
 *
 *   folder pad   x 0.2..4.2,  y 0.2..6.8   six file plates at x 0.4, y 0.5 + 1.05 i (w 3.6)
 *   request      x 0.4,       y 7.2        a plate with the URL being served
 *   tree         x 4.8..17,   y 0.2..7.6   the content spine steps (+1.2, +1.2) per level, from
 *                                          RootLayout (6.2, 1.0) to Page (12.2, 7.0); each boundary's
 *                                          fallback sits beside its content child on the anti-diagonal,
 *                                          offset (+2.9, −2.9): NotFound (11.5, 0.5) · ShopError (13.9, 2.9) ·
 *                                          Loading (15.1, 4.1)
 *   Boundaries are thin plates (label on top); components are taller blocks.
 */
const COLS = 17
const ROWS = 8

const FILES: { id: FileId; label: string }[] = [
  { id: 'layout', label: 'layout.tsx' },
  { id: 'notFound', label: 'not-found.tsx' },
  { id: 'shopLayout', label: 'shop/layout.tsx' },
  { id: 'loading', label: 'shop/loading.tsx' },
  { id: 'error', label: 'shop/error.tsx' },
  { id: 'page', label: 'shop/page.tsx' },
]

const spine = (l: number) => ({ x: 6.2 + 1.2 * l, y: 1.0 + 1.2 * l })
const beside = (l: number) => ({ x: spine(l).x + 2.9, y: spine(l).y - 2.9 })

const NODES: Record<NodeId, { c: { x: number; y: number }; label: string; boundary?: boolean }> = {
  root: { c: spine(0), label: 'RootLayout' },
  nfb: { c: spine(1), label: '404 boundary', boundary: true },
  notFound: { c: beside(2), label: 'NotFound' },
  shop: { c: spine(2), label: 'ShopLayout' },
  eb: { c: spine(3), label: 'error boundary', boundary: true },
  shopError: { c: beside(4), label: 'ShopError' },
  suspense: { c: spine(4), label: 'Suspense', boundary: true },
  loading: { c: beside(5), label: 'Loading' },
  page: { c: spine(5), label: 'Page' },
}
// Back to front (x + y).
const ORDER: NodeId[] = ['root', 'nfb', 'notFound', 'shop', 'eb', 'shopError', 'suspense', 'loading', 'page']
const EDGES: [NodeId, NodeId, boolean][] = [
  ['root', 'nfb', false],
  ['nfb', 'notFound', true],
  ['nfb', 'shop', false],
  ['shop', 'eb', false],
  ['eb', 'shopError', true],
  ['eb', 'suspense', false],
  ['suspense', 'loading', true],
  ['suspense', 'page', false],
]
const SIZE = { w: 2.6, d: 0.9 }

const toneOf: Record<NodeState, ShadeName> = { idle: 'neutral', render: 'stack', sent: 'micro', wait: 'webapi', static: 'macro' }

const mid = (id: NodeId) => ({ ...NODES[id].c, z: 0 })

export function Scene({ step }: { step: Step }) {
  const { nodes, files } = step
  const present = ORDER.filter((id) => nodes[id])

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Files: ${files.length ? files.join(', ') : 'none'} in focus. ${step.url ? `Request ${step.url}. ` : ''}Tree: ${
        present.map((id) => `${NODES[id].label} ${nodes[id]}`).join(' > ') || 'empty'
      }.${step.alert ? ` Error at ${NODES[step.alert].label}.` : ''}`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={0.2} y={0.2} w={4} d={6.6} tone="neutral" label="app/" active={files.length > 0} />

      {FILES.map((f, i) => (
        <IsoBlock
          key={`file-${f.id}`}
          at={{ x: 0.4, y: 0.5 + i * 1.05, z: 0 }}
          w={3.6}
          d={0.8}
          h={0.2}
          tone={files.includes(f.id) ? 'stack' : 'neutral'}
          label={f.label}
          labelOn="top"
          active={files.includes(f.id)}
        />
      ))}

      <AnimatePresence>
        {step.url && (
          <IsoBlock
            key={`url-${step.url}`}
            at={{ x: 0.4, y: 7.2, z: 0 }}
            w={3.6}
            d={0.8}
            h={0.3}
            tone="webapi"
            label={`GET ${step.url}`}
            labelOn="top"
            enterFrom={{ x: -2, y: 0, z: 1 }}
            exitTo={{ x: 2, y: 0, z: 1 }}
          />
        )}
      </AnimatePresence>


      {step.alert && <IsoRing key={`alert-${step.alert}`} cx={NODES[step.alert].c.x} cy={NODES[step.alert].c.y} r={1.8} spinning tone="alert" />}

      <AnimatePresence>
        {EDGES.filter(([a, b]) => nodes[a] && nodes[b]).map(([a, b, fallback]) => (
          <IsoLink
            key={`edge-${b}`}
            from={mid(a)}
            to={mid(b)}
            color={nodes[b] === 'render' ? shades.stack.top : shades.neutral.edge}
            active={nodes[b] === 'render'}
            dashed={fallback}
          />
        ))}
      </AnimatePresence>

      <AnimatePresence>
        {present.map((id) => {
          const n = NODES[id]
          const s = nodes[id]!
          return (
            <IsoBlock
              key={`node-${id}`}
              at={{ x: n.c.x - SIZE.w / 2, y: n.c.y - SIZE.d / 2, z: 0 }}
              {...SIZE}
              h={n.boundary ? 0.2 : 0.5}
              tone={toneOf[s]}
              label={n.label}
              labelOn="top"
              active={s === 'render' || s === 'wait'}
              enterFrom={{ x: -2, y: -1, z: 1.5 }}
            />
          )
        })}
      </AnimatePresence>
    </svg>
  )
}
