import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, IsoRing, viewBoxFor, type ShadeName } from '../../../iso'
import type { CookieState, Step } from './steps'

/*
 * Floor plan (world units), 12 × 9. Three pads step (+3.8, −2.6) so they read nearly level on screen: the tab on the
 * left, the browser's cookie jar for localhost in the middle, the bank on the right.
 *
 *   tab     x 0.3..3.5   y 5.4..8.4   the page it shows (block) + its site (plate)
 *   jar     x 4.1..7.7   y 2.8..7.0   cookie a, cookie b (back), the request leaving this step (front)
 *   bank    x 8.1..11.7  y 0.2..3.6   the balance, the token check
 */
const COLS = 12
const ROWS = 9
const TAB = { x: 0.3, y: 5.4 }
const JAR = { x: 4.1, y: 2.8 }
const BANK = { x: 8.1, y: 0.2 }

const COOKIE: Record<CookieState, { tone: ShadeName; suffix: string }> = {
  rest: { tone: 'macro', suffix: '' },
  sent: { tone: 'webapi', suffix: ' → sent' },
  kept: { tone: 'neutral', suffix: ' · kept' },
}
const TOKEN: Record<Step['token'], { tone: ShadeName; label: string }> = {
  off: { tone: 'neutral', label: 'no token check' },
  on: { tone: 'macro', label: 'token check' },
  refused: { tone: 'micro', label: '403 · no token' },
}

export function Scene({ step }: { step: Step }) {
  const { tab, post, cookies, balance, stolen, token } = step
  const jar = [
    { id: 'a', label: 'a · None', state: cookies.a },
    { id: 'b', label: 'b · Lax', state: cookies.b },
  ]

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Tab: ${tab === 'evil' ? 'the attacker’s page on 127.0.0.1' : 'the bank on localhost'}${
        post ? ', posting to /transfer' : ''
      }. Cookie a: ${cookies.a}; cookie b: ${cookies.b}. Bank balance ${balance}${stolen ? ', 50 sent to the attacker' : ''}; ${
        TOKEN[token].label
      }.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={TAB.x} y={TAB.y} w={3.2} d={3} tone="stack" label="the tab" active={!!tab} />
      <IsoPad x={JAR.x} y={JAR.y} w={3.6} d={4.2} tone="macro" label="jar · localhost" active />
      <IsoPad x={BANK.x} y={BANK.y} w={3.6} d={3.4} tone="micro" label="bank" active />

      {/* Back to front: the bank, the cookie jar, then the tab. */}
      <IsoBlock
        at={{ x: BANK.x + 0.4, y: BANK.y + 0.3, z: 0 }}
        w={2.8}
        d={1.2}
        h={0.6}
        tone={stolen ? 'webapi' : 'micro'}
        label={`balance ${balance}`}
        labelOn="top"
        active={stolen}
      />
      {stolen && <IsoRing cx={BANK.x + 1.8} cy={BANK.y + 0.9} r={1.5} spinning={false} tone="alert" />}
      <IsoBlock
        at={{ x: BANK.x + 0.2, y: BANK.y + 2.1, z: 0 }}
        w={3.2}
        d={0.8}
        h={token === 'off' ? 0.15 : 0.35}
        tone={TOKEN[token].tone}
        label={TOKEN[token].label}
        labelOn="top"
        active={token === 'refused'}
      />

      {jar.map((c, i) => (
        <IsoBlock
          key={c.id}
          at={{ x: JAR.x + 0.2, y: JAR.y + 0.3 + i * 1, z: c.state === 'sent' ? 0.3 : 0 }}
          w={3.2}
          d={0.8}
          h={c.state === 'kept' ? 0.15 : 0.35}
          tone={COOKIE[c.state].tone}
          label={c.label + COOKIE[c.state].suffix}
          labelOn="top"
          active={c.state === 'sent'}
        />
      ))}
      <AnimatePresence>
        {post && (
          <IsoBlock
            key={`post-${token}`}
            at={{ x: JAR.x + 0.2, y: JAR.y + 3, z: 0 }}
            w={3.2}
            d={0.8}
            h={0.25}
            tone="stack"
            label="POST /transfer"
            labelOn="top"
            enterFrom={{ x: -3.8, y: 2.6, z: 0.6 }}
            exitTo={{ x: 3.8, y: -2.6, z: 0.6 }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {tab && (
          <IsoBlock
            key={`tab-${tab}`}
            at={{ x: TAB.x + 0.2, y: TAB.y + 0.3, z: 0 }}
            w={2.8}
            d={1.2}
            h={0.6}
            tone={tab === 'evil' ? 'stack' : 'macro'}
            label={tab === 'evil' ? 'attacker page' : 'bank /login'}
            labelOn="top"
            enterFrom={{ x: -2, y: 0, z: 1 }}
            exitTo={{ x: 0, y: 0, z: 1 }}
          />
        )}
      </AnimatePresence>
      <IsoBlock
        at={{ x: TAB.x + 0.2, y: TAB.y + 1.9, z: 0 }}
        w={2.8}
        d={0.8}
        h={0.2}
        tone="neutral"
        label={tab === 'evil' ? 'site 127.0.0.1' : 'site localhost'}
        labelOn="top"
      />
    </svg>
  )
}
