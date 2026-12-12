import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, IsoRing, viewBoxFor, type ShadeName } from '../../../iso'
import type { Step } from './steps'

/*
 * Floor plan (world units), 12 × 9. Three pads step (+3.8, −2.6) so they read nearly level on screen: the broker on
 * the left, the consumer in the middle, the database on the right.
 *
 *   broker    x 0.3..3.5   y 5.2..8.2   the message while unacked (block), the delivery count (plate)
 *   consumer  x 4.1..7.3   y 2.6..6.6   its state (block), the delivery arriving (front plate)
 *   database  x 7.9..11.1  y 0.0..4.0   balance (back block), processed ids (plates), the statement arriving (front)
 */
const COLS = 12
const ROWS = 9
const BROKER = { x: 0.3, y: 5.2 }
const CONS = { x: 4.1, y: 2.6 }
const DB = { x: 7.9, y: 0 }

const CONSUMER_TONE: Record<Step['consumer'], ShadeName> = {
  idle: 'neutral',
  handling: 'stack',
  crashed: 'webapi',
  skipped: 'micro',
  acked: 'micro',
}

export function Scene({ step }: { step: Step }) {
  const { broker, consumer, handler, balance, doubled, processed, msg } = step

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Broker: ${broker.queued ? 'm1 waiting' : 'empty'}, ${broker.deliveries} deliveries. Consumer: ${consumer}. Balance ${balance}${doubled ? ', counted twice' : ''}. Processed: ${processed.join(', ') || 'none'}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={BROKER.x} y={BROKER.y} w={3.2} d={3} tone="macro" label="broker" active={broker.queued} />
      <IsoPad
        x={CONS.x}
        y={CONS.y}
        w={3.2}
        d={4}
        tone="stack"
        label={handler ? `consumer · ${handler}` : 'consumer'}
        active={consumer !== 'idle'}
      />
      <IsoPad x={DB.x} y={DB.y} w={3.2} d={4} tone="micro" label="database" active={msg?.to === 'db'} />

      {/* Back to front: the database, the consumer, then the broker. */}
      {doubled && <IsoRing cx={DB.x + 1.6} cy={DB.y + 0.9} r={1.5} spinning={false} tone="alert" />}
      <IsoBlock
        at={{ x: DB.x + 0.4, y: DB.y + 0.3, z: 0 }}
        w={2.4}
        d={1.2}
        h={0.6}
        tone={doubled ? 'webapi' : balance ? 'micro' : 'neutral'}
        label={`balance ${balance}`}
      />
      <AnimatePresence>
        {processed.map((id, i) => (
          <IsoBlock
            key={`processed-${id}`}
            at={{ x: DB.x + 0.2, y: DB.y + 1.9 + i * 0.95, z: 0 }}
            w={2.8}
            d={0.8}
            h={0.2}
            tone="micro"
            label={`processed ${id}`}
            labelOn="top"
            enterFrom={{ x: 0, y: 1, z: 0.8 }}
            exitTo={{ x: 0, y: 0, z: 1 }}
          />
        ))}
      </AnimatePresence>
      <AnimatePresence>
        {msg?.to === 'db' && (
          <IsoBlock
            key={msg.id}
            at={{ x: DB.x + 0.2, y: DB.y + 3.0, z: 0 }}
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

      {consumer === 'crashed' && <IsoRing cx={CONS.x + 1.6} cy={CONS.y + 1.2} r={1.5} spinning={false} tone="alert" />}
      <IsoBlock
        at={{ x: CONS.x + 0.4, y: CONS.y + 0.6, z: 0 }}
        w={2.4}
        d={1.2}
        h={0.6}
        tone={CONSUMER_TONE[consumer]}
        label={consumer}
        active={consumer === 'crashed' || consumer === 'skipped'}
      />
      <AnimatePresence>
        {msg?.to === 'consumer' && (
          <IsoBlock
            key={msg.id}
            at={{ x: CONS.x + 0.2, y: CONS.y + 3.0, z: 0 }}
            w={2.8}
            d={0.8}
            h={0.2}
            tone={broker.deliveries > 1 ? 'webapi' : 'stack'}
            label={msg.label}
            labelOn="top"
            enterFrom={{ x: -3.8, y: 2.6, z: 0.6 }}
            exitTo={{ x: 0, y: -1, z: 0.6 }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {broker.queued && (
          <IsoBlock
            key="queued-m1"
            at={{ x: BROKER.x + 0.4, y: BROKER.y + 0.3, z: 0 }}
            w={2.4}
            d={1.2}
            h={0.6}
            tone="macro"
            label="m1 · +50"
            enterFrom={{ x: 0, y: 0, z: 1 }}
            exitTo={{ x: 0, y: 0, z: 1 }}
          />
        )}
      </AnimatePresence>
      <IsoBlock
        at={{ x: BROKER.x + 0.2, y: BROKER.y + 1.9, z: 0 }}
        w={2.8}
        d={0.8}
        h={0.2}
        tone={broker.queued ? (broker.deliveries > 1 ? 'webapi' : 'macro') : 'micro'}
        label={broker.queued ? `sent ×${broker.deliveries}` : 'acked'}
        labelOn="top"
      />
    </svg>
  )
}
