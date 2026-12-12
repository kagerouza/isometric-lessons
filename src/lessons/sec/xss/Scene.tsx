import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, IsoRing, viewBoxFor, type ShadeName } from '../../../iso'
import type { Part, Step } from './steps'

/*
 * Floor plan (world units), 12 × 9. Three pads step (+3.8, −2.6) so they read nearly level on screen: the stored
 * comment on the left, the page as the browser parsed it in the middle, the reader's session on the right.
 *
 *   comment  x 0.3..3.5   y 5.4..8.4   the payload (block) + how the page inserts comments (plate)
 *   page     x 4.1..7.7   y 2.8..8.4   one plate per parsed node, back to front; the CSP plate (front)
 *   reader   x 8.1..11.7  y 0.2..3.4   the session cookie
 */
const COLS = 12
const ROWS = 9
const IN = { x: 0.3, y: 5.4 }
const PAGE = { x: 4.1, y: 2.8 }
const READER = { x: 8.1, y: 0.2 }

const PART: Record<Part['kind'], ShadeName> = { code: 'macro', data: 'micro', inject: 'webapi', dead: 'neutral' }
const COOKIE: Record<Step['cookie'], { tone: ShadeName; label: string }> = {
  rest: { tone: 'neutral', label: 'sid=k9' },
  leak: { tone: 'webapi', label: 'sid=k9 read' },
  hidden: { tone: 'macro', label: 'sid · HttpOnly' },
}

export function Scene({ step }: { step: Step }) {
  const { input, mode, page, csp, cookie } = step
  const c = COOKIE[cookie]

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Comment: ${input ?? 'none'}, ${mode === 'glued' ? 'glued in as HTML' : 'escaped'}. Page: ${
        page.length ? page.map((p) => `${p.label} (${p.kind})`).join(', ') : 'not rendered yet'
      }.${csp ? ` CSP ${csp === 'blocked' ? 'blocked a script' : 'sent'}.` : ''} Cookie: ${c.label}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={IN.x} y={IN.y} w={3.2} d={3} tone="stack" label="comment" active={!!input} />
      <IsoPad x={PAGE.x} y={PAGE.y} w={3.6} d={5.6} tone="macro" label="the page" active={page.length > 0} />
      <IsoPad x={READER.x} y={READER.y} w={3.6} d={3.2} tone="micro" label="reader" active />

      {/* Back to front: the reader (furthest back), the page, then the comment. */}
      <IsoBlock
        at={{ x: READER.x + 0.4, y: READER.y + 0.8, z: 0 }}
        w={2.8}
        d={1.2}
        h={cookie === 'rest' ? 0.35 : 0.6}
        tone={c.tone}
        label={c.label}
        labelOn="top"
        active={cookie === 'leak'}
      />
      {cookie === 'leak' && (
        <IsoRing cx={READER.x + 1.8} cy={READER.y + 1.4} r={1.5} spinning={false} tone="alert" />
      )}

      <AnimatePresence>
        {page.map((p, i) => (
          <IsoBlock
            key={`${mode}-${i}-${p.label}`}
            at={{ x: PAGE.x + 0.2, y: PAGE.y + 0.3 + i * 0.85, z: 0 }}
            w={3.2}
            d={0.7}
            h={p.kind === 'dead' ? 0.1 : 0.25}
            tone={PART[p.kind]}
            label={p.label}
            labelOn="top"
            active={p.kind === 'inject'}
            enterFrom={{ x: -3.8, y: 2.6, z: 0.6 }}
            exitTo={{ x: 0, y: 0, z: 1 }}
          />
        ))}
      </AnimatePresence>
      <AnimatePresence>
        {csp && (
          <IsoBlock
            key="csp"
            at={{ x: PAGE.x + 0.2, y: PAGE.y + 4.6, z: 0 }}
            w={3.2}
            d={0.8}
            h={0.4}
            tone={csp === 'blocked' ? 'micro' : 'macro'}
            label={csp === 'blocked' ? 'CSP: blocked' : 'CSP: nonce'}
            labelOn="top"
            active={csp === 'blocked'}
            enterFrom={{ x: 0, y: 0, z: 1 }}
            exitTo={{ x: 0, y: 0, z: 1 }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {input && (
          <IsoBlock
            key={`in-${input}`}
            at={{ x: IN.x + 0.2, y: IN.y + 0.3, z: 0 }}
            w={2.8}
            d={1.2}
            h={0.6}
            tone="stack"
            label={input}
            labelOn="top"
            enterFrom={{ x: -2, y: 0, z: 1 }}
            exitTo={{ x: 0, y: 0, z: 1 }}
          />
        )}
      </AnimatePresence>
      <IsoBlock
        at={{ x: IN.x + 0.2, y: IN.y + 1.9, z: 0 }}
        w={2.8}
        d={0.8}
        h={0.2}
        tone={mode === 'glued' ? 'neutral' : 'micro'}
        label={mode === 'glued' ? 'glued as HTML' : 'escaped'}
        labelOn="top"
      />
    </svg>
  )
}
