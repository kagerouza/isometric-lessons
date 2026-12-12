import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, IsoRing, viewBoxFor, type ShadeName } from '../../../iso'
import type { Place, Step, Token } from './steps'

/*
 * Floor plan (world units), 12 × 9. Three pads step (+3.8, −2.6) so they read nearly level on screen: the secret on
 * the server on the left, what is being written (a log line, the config, a scan) in the middle, where it ends up on
 * the right.
 *
 *   secret   x 0.3..3.5   y 5.4..8.4   the key (block) + where it lives (plate)
 *   channel  x 4.1..7.7   y 2.8..7.6   one plate per piece, back to front
 *   place    x 8.1..11.7  y 0.2..4.4   log stores, the server, or the repo's files
 */
const COLS = 12
const ROWS = 9
const LEFT = { x: 0.3, y: 5.4 }
const MID = { x: 4.1, y: 2.8 }
const RIGHT = { x: 8.1, y: 0.2 }

const TOKEN: Record<Token['kind'], ShadeName> = { code: 'macro', data: 'micro', inject: 'webapi', dead: 'neutral' }
const PLACE: Record<Place['state'], ShadeName> = { rest: 'neutral', ok: 'micro', leak: 'webapi' }

export function Scene({ step }: { step: Step }) {
  const { secret, channel, pieces, place, places } = step
  const leaks = places.map((p, i) => ({ p, i })).filter(({ p }) => p.state === 'leak')

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Secret ${secret.label}, ${secret.where}. ${channel}: ${
        pieces.length ? pieces.map((p) => `${p.label} (${p.kind})`).join(', ') : 'nothing yet'
      }. ${place}: ${places.map((p) => `${p.label} ${p.state}`).join(', ')}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={LEFT.x} y={LEFT.y} w={3.2} d={3} tone="macro" label="server" active={secret.state === 'live'} />
      <IsoPad x={MID.x} y={MID.y} w={3.6} d={4.8} tone="macro" label={channel} active={pieces.length > 0} />
      <IsoPad x={RIGHT.x} y={RIGHT.y} w={3.6} d={4.2} tone="micro" label={place} active />

      {/* Back to front: where it ends up, the channel, then the server. */}
      <AnimatePresence>
        {places.map((p, i) => (
          <IsoBlock
            key={`${place}-${p.id}`}
            at={{ x: RIGHT.x + 0.2, y: RIGHT.y + 0.4 + i * 1.2, z: 0 }}
            w={3.2}
            d={0.9}
            h={p.state === 'rest' ? 0.3 : 0.55}
            tone={PLACE[p.state]}
            label={p.label}
            labelOn="top"
            active={p.state !== 'rest'}
            enterFrom={{ x: 0, y: 0, z: 1 }}
            exitTo={{ x: 0, y: 0, z: 1 }}
          />
        ))}
      </AnimatePresence>
      {leaks.map(({ p, i }) => (
        <IsoRing
          key={`ring-${p.id}`}
          cx={RIGHT.x + 1.8}
          cy={RIGHT.y + 0.85 + i * 1.2}
          r={1.3}
          spinning={false}
          tone="alert"
        />
      ))}

      <AnimatePresence>
        {pieces.map((t, i) => (
          <IsoBlock
            key={`${channel}-${i}-${t.label}`}
            at={{ x: MID.x + 0.2, y: MID.y + 0.3 + i * 0.85, z: 0 }}
            w={3.2}
            d={0.7}
            h={t.kind === 'dead' ? 0.1 : 0.25}
            tone={TOKEN[t.kind]}
            label={t.label}
            labelOn="top"
            active={t.kind === 'inject'}
            enterFrom={{ x: -3.8, y: 2.6, z: 0.6 }}
            exitTo={{ x: 0, y: 0, z: 1 }}
          />
        ))}
      </AnimatePresence>

      <AnimatePresence>
        <IsoBlock
          key={`secret-${secret.label}-${secret.state}`}
          at={{ x: LEFT.x + 0.2, y: LEFT.y + 0.3, z: 0 }}
          w={2.8}
          d={1.2}
          h={secret.state === 'live' ? 0.6 : 0.3}
          tone={secret.state === 'live' ? 'macro' : 'neutral'}
          label={secret.label}
          labelOn="top"
          enterFrom={{ x: 0, y: 0, z: 1 }}
          exitTo={{ x: 0, y: 0, z: 1 }}
        />
      </AnimatePresence>
      <IsoBlock
        at={{ x: LEFT.x + 0.2, y: LEFT.y + 1.9, z: 0 }}
        w={2.8}
        d={0.8}
        h={0.2}
        tone={secret.state === 'revoked' ? 'micro' : 'neutral'}
        label={secret.where}
        labelOn="top"
      />
    </svg>
  )
}
