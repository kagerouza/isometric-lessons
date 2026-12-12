import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, IsoRing, viewBoxFor, type ShadeName } from '../../../iso'
import type { Step } from './steps'

/*
 * Floor plan (world units), 12 × 9. Three pads step (+3.8, −2.6) so they read nearly level on screen: the app (and
 * its relay) on the left, the database in the middle, the broker on the right.
 *
 *   app       x 0.3..3.5   y 5.2..8.2   what it is doing (block)
 *   database  x 4.1..7.3   y 2.6..6.6   orders (back row of blocks), outbox rows (plates), the write arriving (front)
 *   broker    x 7.9..11.1  y 0.0..4.0   up/down (back plate), accepted events (blocks), the publish arriving (front)
 */
const COLS = 12
const ROWS = 9
const APP = { x: 0.3, y: 5.2 }
const DB = { x: 4.1, y: 2.6 }
const BROKER = { x: 7.9, y: 0 }

const APP_TONE: Record<Step['app']['tone'], ShadeName> = {
  idle: 'neutral',
  run: 'stack',
  fail: 'webapi',
  ok: 'micro',
}

export function Scene({ step }: { step: Step }) {
  const { app, orders, outbox, broker, sent, msg } = step
  const lost = orders.find((o) => o.lost)
  const dup = sent.some((s) => s.dup)

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.2)}
      className="h-auto w-full"
      role="img"
      aria-label={`App: ${app.label}. Orders: ${orders.map((o) => o.id).join(', ') || 'none'}. Outbox: ${
        outbox.join(', ') || 'empty'
      }. Broker ${broker}, events sent: ${sent.map((s) => s.id).join(', ') || 'none'}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={APP.x} y={APP.y} w={3.2} d={3} tone="stack" label="app" active={app.tone !== 'idle'} />
      <IsoPad x={DB.x} y={DB.y} w={3.2} d={4} tone="micro" label="database" active={msg?.to === 'db'} />
      <IsoPad x={BROKER.x} y={BROKER.y} w={3.2} d={4} tone="macro" label="broker" active={broker === 'up'} />

      {/* Back to front: the broker, the database, then the app. */}
      <IsoBlock
        at={{ x: BROKER.x + 0.2, y: BROKER.y + 0.2, z: 0 }}
        w={2.8}
        d={0.8}
        h={0.2}
        tone={broker === 'up' ? 'micro' : 'webapi'}
        label={broker === 'up' ? 'broker up' : 'broker down'}
        labelOn="top"
      />
      {dup && <IsoRing cx={BROKER.x + 1.6} cy={BROKER.y + 1.85} r={1.5} spinning={false} tone="alert" />}
      <AnimatePresence>
        {sent.map((s, i) => (
          <IsoBlock
            key={`sent-${i}`}
            at={{ x: BROKER.x + 0.25 + i * 1.45, y: BROKER.y + 1.3, z: 0 }}
            w={1.2}
            d={1.1}
            h={0.5}
            tone={s.dup ? 'webapi' : 'micro'}
            label={s.id.replace('order ', '#')}
            enterFrom={{ x: 0, y: 1.7, z: 0.6 }}
            exitTo={{ x: 0, y: 0, z: 1 }}
          />
        ))}
      </AnimatePresence>
      <AnimatePresence>
        {msg?.to === 'broker' && (
          <IsoBlock
            key={msg.id}
            at={{ x: BROKER.x + 0.2, y: BROKER.y + 3.0, z: 0 }}
            w={2.8}
            d={0.8}
            h={0.2}
            tone={msg.failed ? 'webapi' : 'stack'}
            label={msg.failed ? `${msg.label} ✕` : msg.label}
            labelOn="top"
            active={msg.failed}
            enterFrom={{ x: -3.8, y: 2.6, z: 0.6 }}
            exitTo={msg.failed ? { x: -3.8, y: 2.6, z: 0.6 } : { x: 0, y: -1.7, z: 0.6 }}
          />
        )}
      </AnimatePresence>

      {lost && <IsoRing cx={DB.x + 0.85} cy={DB.y + 0.8} r={1} spinning={false} tone="alert" label="no event" />}
      <AnimatePresence>
        {orders.map((o, i) => (
          <IsoBlock
            key={`order-${o.id}`}
            at={{ x: DB.x + 0.25 + i * 1.45, y: DB.y + 0.25, z: 0 }}
            w={1.2}
            d={1.1}
            h={0.5}
            tone={o.lost ? 'webapi' : 'micro'}
            label={`order ${o.id}`}
            labelOn="top"
            enterFrom={{ x: 0, y: 2.5, z: 0.8 }}
            exitTo={{ x: 0, y: 0, z: 1 }}
          />
        ))}
      </AnimatePresence>
      <AnimatePresence>
        {outbox.map((id, i) => (
          <IsoBlock
            key={`outbox-${id}`}
            at={{ x: DB.x + 0.2, y: DB.y + 1.75 + i * 0.95, z: 0 }}
            w={2.8}
            d={0.8}
            h={0.2}
            tone="macro"
            label={`outbox ${id}`}
            labelOn="top"
            enterFrom={{ x: 0, y: 1.2, z: 0.8 }}
            exitTo={{ x: 3.8, y: -2.6, z: 0.6 }}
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

      {app.tone === 'fail' && <IsoRing cx={APP.x + 1.6} cy={APP.y + 1.5} r={1.5} spinning={false} tone="alert" />}
      <IsoBlock
        at={{ x: APP.x + 0.4, y: APP.y + 0.8, z: 0 }}
        w={2.4}
        d={1.4}
        h={0.6}
        tone={APP_TONE[app.tone]}
        label={app.label}
        active={app.tone === 'fail'}
      />
    </svg>
  )
}
