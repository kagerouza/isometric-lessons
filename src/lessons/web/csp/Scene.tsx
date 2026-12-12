import { AnimatePresence } from 'motion/react'
import { IsoArrow, IsoBlock, IsoGrid, IsoPad, IsoRing, shades, viewBoxFor, type ShadeName } from '../../../iso'
import type { ScriptId, ScriptState, Step } from './steps'

/*
 * Floor plan (world units), 12 × 8. Client on the left, server on the right, the network lane between them.
 *
 *   browser pad    x 0.3..5.8,  y 0.3..7.7
 *     policy       x 0.5..2.5,  y 0.5..1.3     the CSP once the page has it
 *     scripts      x 0.5..4.5,  y 1.6 + i × 1.0 (d 0.8)   one thin plate per script, in document order
 *     verdict ring x ≈ 5.1                    beside a blocked script
 *   network lane   x 6.1..8.3,  y 0.3..7.7     the policy and the /app.js request travel here
 *   server pad     x 8.6..11.7, y 0.3..7.7
 *     policy       x 9.1..11.1, y 0.5..1.3     where the header is written
 *     server       x 8.9..11.5, y 3.4..4.8
 *
 * The policy plate keeps one id and one size, so it flies from the server across the lane into the browser.
 */
const COLS = 12
const ROWS = 8
const ROW = { x: 0.5, w: 4.0, d: 0.8, h: 0.3 }
const rowY = (i: number) => 1.6 + i * 1.0
const POLICY = { w: 2.0, d: 0.8, h: 0.35 }
const POLICY_AT = { server: { x: 9.1, y: 0.5 }, lane: { x: 6.2, y: 0.5 }, browser: { x: 0.5, y: 0.5 } }
const PACKET = { x: 6.2, y: 4.6, w: 2.0, d: 0.8, h: 0.4 }

const LABEL: Record<ScriptId, string> = {
  nonce1: '<script nonce> 1',
  inline: '<script> inline',
  onerror: 'onerror="…"',
  app: 'src="/app.js"',
  nonce2: '<script nonce> 2',
  injected: 'injected <script>',
}
const STATE_TONE: Record<ScriptState, ShadeName> = { waiting: 'neutral', ran: 'micro', blocked: 'webapi' }

export function Scene({ step }: { step: Step }) {
  const { policy, scripts, focus, fetch } = step
  const p = POLICY_AT[policy]
  const appRow = scripts.findIndex((s) => s.id === 'app')

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.4)}
      className="h-auto w-full"
      role="img"
      aria-label={`Policy is ${policy === 'browser' ? 'applied in the browser' : `on the ${policy}`}. ${
        scripts.map((s) => `${LABEL[s.id]}: ${s.state}`).join(', ') || 'No scripts yet'
      }.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={0.3} y={0.3} w={5.5} d={7.4} tone="neutral" label="browser" active={policy === 'browser'} />
      <IsoPad x={6.1} y={0.3} w={2.2} d={7.4} tone="macro" label="network" active={policy === 'lane' || !!fetch} />
      <IsoPad x={8.6} y={0.3} w={3.1} d={7.4} tone="neutral" label="server" active={policy === 'server'} />

      <AnimatePresence>
        {scripts.map((s, i) => (
          <IsoBlock
            key={`script-${s.id}`}
            at={{ x: ROW.x, y: rowY(i), z: 0 }}
            w={ROW.w}
            d={ROW.d}
            h={ROW.h}
            tone={s.id === focus && s.state === 'waiting' ? 'stack' : STATE_TONE[s.state]}
            label={LABEL[s.id]}
            labelOn="top"
            active={s.id === focus}
            enterFrom={{ x: 0, y: 0, z: 1.5 }}
          />
        ))}
      </AnimatePresence>
      {scripts.map((s, i) =>
        s.state === 'blocked' ? (
          <IsoRing key={`ring-${s.id}`} cx={5.1} cy={rowY(i) + ROW.d / 2} r={0.3} spinning={false} tone="alert" />
        ) : null,
      )}

      <IsoBlock
        key="policy"
        at={{ x: p.x, y: p.y, z: 0 }}
        w={POLICY.w}
        d={POLICY.d}
        h={POLICY.h}
        tone={policy === 'browser' ? 'macro' : 'stack'}
        label="CSP"
        active={policy !== 'browser'}
      />

      {/* The server sits in front of where the policy is written, so it is drawn after it. */}
      <IsoBlock key="server" at={{ x: 8.9, y: 3.4, z: 0 }} w={2.6} d={1.4} h={0.8} tone="neutral" label="node http" />

      <AnimatePresence>
        {fetch && (
          <IsoBlock
            key={`packet-${fetch}`}
            at={{ x: PACKET.x, y: PACKET.y, z: 0 }}
            w={PACKET.w}
            d={PACKET.d}
            h={PACKET.h}
            tone={fetch === 'request' ? 'stack' : 'micro'}
            label={fetch === 'request' ? 'GET /app' : 'app.js'}
            enterFrom={fetch === 'request' ? { x: -3, y: 0, z: 0 } : { x: 3, y: 0, z: 0 }}
            exitTo={fetch === 'request' ? { x: 3, y: 0, z: 0 } : { x: -3, y: 0, z: 0 }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {fetch === 'request' && (
          <IsoArrow
            key="to-server"
            from={{ x: PACKET.x + PACKET.w, y: PACKET.y + 0.4, z: 0.3 }}
            to={{ x: 8.9, y: 4.4, z: 0.5 }}
            color={shades.stack.left}
            arc={0.6}
          />
        )}
        {fetch === 'response' && appRow >= 0 && (
          <IsoArrow
            key="to-row"
            from={{ x: PACKET.x, y: PACKET.y + 0.4, z: 0.3 }}
            to={{ x: ROW.x + ROW.w + 0.05, y: rowY(appRow) + ROW.d / 2, z: ROW.h }}
            color={shades.micro.left}
            arc={0.8}
          />
        )}
      </AnimatePresence>
    </svg>
  )
}
