import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, IsoRing, viewBoxFor, type ShadeName } from '../../../iso'
import type { Part, Step } from './steps'

/*
 * Floor plan (world units), 12 × 9. Three pads step (+3.8, −2.6) so they read nearly level on screen: the address
 * bar on the left, the page's DOM in the middle, what a script in the page can reach on the right.
 *
 *   url     x 0.3..3.5   y 5.4..8.4   the hash (block) + what the server saw (plate)
 *   page    x 4.1..7.7   y 2.8..8.2   one plate per node, p#a's first, then p#b's
 *   powers  x 8.1..11.7  y 0.2..3.6   the DOM, cookies, the API: at rest, or in the attacker's hands
 */
const COLS = 12
const ROWS = 9
const URL_PAD = { x: 0.3, y: 5.4 }
const PAGE = { x: 4.1, y: 2.8 }
const POWERS = { x: 8.1, y: 0.2 }

const PART: Record<Part['kind'], ShadeName> = { code: 'macro', data: 'micro', inject: 'webapi' }
const REACH = ['the DOM', 'cookies', 'API as reader']

export function Scene({ step }: { step: Step }) {
  const { hash, dom, ran } = step

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Address bar: ${hash ?? 'no hash'}; the server saw only /. Page: ${
        dom.length ? dom.map((p) => `${p.label} (${p.kind})`).join(', ') : 'empty'
      }. ${ran ? 'The payload ran with the page’s access.' : 'Nothing has run.'}`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={URL_PAD.x} y={URL_PAD.y} w={3.2} d={3} tone="stack" label="address bar" active={!!hash} />
      <IsoPad x={PAGE.x} y={PAGE.y} w={3.6} d={5.4} tone="macro" label="the page" active={dom.length > 0} />
      <IsoPad x={POWERS.x} y={POWERS.y} w={3.6} d={3.4} tone="micro" label="page can reach" active />

      {/* Back to front: what the page can reach, the page, then the address bar. */}
      {REACH.map((label, i) => (
        <IsoBlock
          key={label}
          at={{ x: POWERS.x + 0.2, y: POWERS.y + 0.3 + i * 0.95, z: 0 }}
          w={3.2}
          d={0.8}
          h={ran ? 0.5 : 0.3}
          tone={ran ? 'webapi' : 'neutral'}
          label={label}
          labelOn="top"
          active={ran}
        />
      ))}
      {ran && <IsoRing cx={POWERS.x + 1.8} cy={POWERS.y + 1.6} r={1.9} spinning={false} tone="alert" />}

      <AnimatePresence>
        {dom.map((p, i) => (
          <IsoBlock
            key={`${i}-${p.label}`}
            at={{ x: PAGE.x + 0.2, y: PAGE.y + 0.3 + i * 0.8 + (i >= 4 ? 0.2 : 0), z: 0 }}
            w={3.2}
            d={0.65}
            h={0.25}
            tone={PART[p.kind]}
            label={p.label}
            labelOn="top"
            active={p.kind === 'inject' && !!ran}
            enterFrom={{ x: -3.8, y: 2.6, z: 0.6 }}
            exitTo={{ x: 0, y: 0, z: 1 }}
          />
        ))}
      </AnimatePresence>

      <AnimatePresence>
        {hash && (
          <IsoBlock
            key="hash"
            at={{ x: URL_PAD.x + 0.2, y: URL_PAD.y + 0.3, z: 0 }}
            w={2.8}
            d={1.2}
            h={0.6}
            tone="stack"
            label={hash}
            labelOn="top"
            enterFrom={{ x: -2, y: 0, z: 1 }}
            exitTo={{ x: 0, y: 0, z: 1 }}
          />
        )}
      </AnimatePresence>
      <IsoBlock
        at={{ x: URL_PAD.x + 0.2, y: URL_PAD.y + 1.9, z: 0 }}
        w={2.8}
        d={0.8}
        h={0.2}
        tone="neutral"
        label="server saw: /"
        labelOn="top"
      />
    </svg>
  )
}
