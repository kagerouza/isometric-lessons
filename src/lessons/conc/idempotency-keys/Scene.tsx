import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, IsoRing, viewBoxFor, type ShadeName } from '../../../iso'
import type { Step } from './steps'

/*
 * Floor plan (world units), 12 × 9. Three pads step (+3.8, −2.6) so they read nearly level on screen: the client on
 * the left, the idem table in the middle, the card provider on the right.
 *
 *   client     x 0.3..3.5   y 5.2..8.2   what it has heard back (block)
 *   table idem x 4.1..7.3   y 2.6..6.6   key rows (back), the statement arriving (front plate)
 *   provider   x 7.9..11.1  y 0.0..4.0   one plate per charge (rows from the back), the charge request (front plate)
 */
const COLS = 12
const ROWS = 9
const CLIENT = { x: 0.3, y: 5.2 }
const TABLE = { x: 4.1, y: 2.6 }
const PROV = { x: 7.9, y: 0 }

const CLIENT_TONE: Record<Step['client']['tone'], ShadeName> = {
  idle: 'neutral',
  wait: 'macro',
  ok: 'micro',
  bad: 'webapi',
}

export function Scene({ step }: { step: Step }) {
  const { client, keys, charges, msg, hit } = step
  const dup = charges.some((c) => c.dup)

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Client: ${client.state}. idem table: ${
        keys.length ? keys.map((k) => `${k.key} ${k.resp ?? ''}`).join(', ') : 'empty'
      }. Charges: ${charges.length}${dup ? ', one of them a duplicate' : ''}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={CLIENT.x} y={CLIENT.y} w={3.2} d={3} tone="macro" label="client" active={client.tone !== 'idle'} />
      <IsoPad x={TABLE.x} y={TABLE.y} w={3.2} d={4} tone="micro" label="table idem" active={keys.length > 0} />
      <IsoPad x={PROV.x} y={PROV.y} w={3.2} d={4} tone="webapi" label="card provider" active={msg?.to === 'provider'} />

      {/* Back to front: the provider, the table, then the client. Rings sit under the blocks they mark. */}
      {dup && <IsoRing cx={PROV.x + 1.6} cy={PROV.y + 1.2} r={1.5} spinning={false} tone="alert" />}
      <AnimatePresence>
        {charges.map((c, i) => (
          <IsoBlock
            key={`charge-${c.n}`}
            at={{ x: PROV.x + 0.2, y: PROV.y + 0.2 + i * 0.7, z: 0 }}
            w={2.8}
            d={0.6}
            h={0.2}
            tone={c.dup ? 'webapi' : 'micro'}
            label={c.dup ? `charge #${c.n} dup` : `charge #${c.n}`}
            labelOn="top"
            enterFrom={{ x: -1.5, y: 2.5, z: 1 }}
            exitTo={{ x: 0, y: 0, z: 1 }}
          />
        ))}
      </AnimatePresence>
      <AnimatePresence>
        {msg?.to === 'provider' && (
          <IsoBlock
            key={msg.id}
            at={{ x: PROV.x + 0.2, y: PROV.y + 3.0, z: 0 }}
            w={2.8}
            d={0.8}
            h={0.2}
            tone="stack"
            label={msg.label}
            labelOn="top"
            enterFrom={{ x: -3.8, y: 2.6, z: 0.6 }}
            exitTo={{ x: 0, y: -1, z: 0.6 }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {keys.map((k, i) => (
          <IsoBlock
            key={`key-${k.key}`}
            at={{ x: TABLE.x + 0.2, y: TABLE.y + 0.25 + i * 0.95, z: 0 }}
            w={2.8}
            d={0.8}
            h={0.35}
            tone={k.resp === 'pending' ? 'macro' : 'micro'}
            label={`${k.key} → ${k.resp ?? ''}`}
            labelOn="top"
            active={hit === k.key}
            enterFrom={{ x: 0, y: 1.5, z: 0.8 }}
            exitTo={{ x: 0, y: 0, z: 1 }}
          />
        ))}
      </AnimatePresence>
      <AnimatePresence>
        {msg?.to === 'table' && (
          <IsoBlock
            key={msg.id}
            at={{ x: TABLE.x + 0.2, y: TABLE.y + 3.0, z: 0 }}
            w={2.8}
            d={0.8}
            h={0.2}
            tone="stack"
            label={msg.label}
            labelOn="top"
            enterFrom={{ x: -3.8, y: 2.6, z: 0.6 }}
            exitTo={{ x: 0, y: -1, z: 0.6 }}
          />
        )}
      </AnimatePresence>

      <IsoBlock
        at={{ x: CLIENT.x + 0.4, y: CLIENT.y + 0.8, z: 0 }}
        w={2.4}
        d={1.4}
        h={0.6}
        tone={CLIENT_TONE[client.tone]}
        label={client.state}
        active={client.tone === 'bad'}
      />
    </svg>
  )
}
