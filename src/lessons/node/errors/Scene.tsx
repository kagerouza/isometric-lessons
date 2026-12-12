import { AnimatePresence, motion } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, shades, toIso, viewBoxFor, type ShadeName } from '../../../iso'
import type { Handler, HandlerState, Item, Step } from './steps'

/*
 * Floor plan (world units, 1 = one tile):
 *
 *   main thread  x 0..3, y 0..3     libuv  x 4..7, y 0..3     exit code  x 8..11, y 0..3
 *   waiting lane (queued callbacks, pending rejections)   x 0..11, y 4.2..6.2
 *   process.on listeners: rejection · uncaught · exit      x 0..11, y 7.4..9.6
 *
 * An Error travels as a coral ring around whatever carries it (a queued callback, a frame).
 */
const COLS = 11
const ROWS = 9.8

const MAIN = { x: 0, y: 0, w: 3, d: 3 }
const LIBUV = { x: 4, y: 0, w: 3, d: 3 }
const EXIT = { x: 8, y: 0, w: 3, d: 3 }
const QUEUE = { x: 0, y: 4.2, w: COLS, d: 2 }
const HANDLERS = { x: 0, y: 7.4, w: COLS, d: 2.2 }

const FRAME = { w: 3, d: 3, h: 0.6 }
const FRAME_STEP = 0.72
const ITEM = { w: 3, d: 1.5, h: 0.6 }
const PLATE = { w: 3.2, d: 1.6, h: 0.35 }
const slotX = (i: number) => 0.3 + i * 3.6

const HANDLER_ORDER: Handler[] = ['rej', 'unc', 'exit']
const HANDLER_LABEL: Record<Handler, string> = { rej: 'rejection', unc: 'uncaught', exit: 'exit' }
const handlerTone: Record<HandlerState, ShadeName> = { idle: 'neutral', firing: 'stack', done: 'micro' }

/**
 * Half of a coral ring lying on the plane z around (cx, cy). Draw the back half before the
 * block it surrounds and the front half after it, so the block sits inside the ring.
 */
function ErrorRing({ cx, cy, z = 0, r, half }: { cx: number; cy: number; z?: number; r: number; half: 'back' | 'front' }) {
  const c = toIso({ x: cx, y: cy, z })
  const rx = r * Math.SQRT2 * 32
  const ry = rx / 2
  const d =
    half === 'back'
      ? `M ${c.sx - rx} ${c.sy} A ${rx} ${ry} 0 0 1 ${c.sx + rx} ${c.sy}`
      : `M ${c.sx + rx} ${c.sy} A ${rx} ${ry} 0 0 1 ${c.sx - rx} ${c.sy}`
  return (
    <motion.path
      d={d}
      fill="none"
      stroke={shades.webapi.left}
      strokeWidth={2.5}
      strokeLinecap="round"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ delay: 0.2, duration: 0.2 }}
      pointerEvents="none"
    />
  )
}

/** A block with an optional coral ring around its footprint. */
function Carrier({ item, at, size, tone, active, enterFrom, exitTo, labelOn }: {
  item: Item
  at: { x: number; y: number; z: number }
  size: { w: number; d: number; h: number }
  tone: ShadeName
  active?: boolean
  enterFrom?: { x: number; y: number; z?: number }
  exitTo?: { x: number; y: number; z?: number }
  labelOn?: 'front' | 'top'
}) {
  const cx = at.x + size.w / 2
  const cy = at.y + size.d / 2
  const r = Math.hypot(size.w, size.d) / 2 + 0.2
  return (
    <g>
      {item.err && <ErrorRing cx={cx} cy={cy} z={at.z} r={r} half="back" />}
      <IsoBlock at={at} {...size} tone={tone} label={item.label} labelOn={labelOn} active={active} enterFrom={enterFrom} exitTo={exitTo} />
      {item.err && <ErrorRing cx={cx} cy={cy} z={at.z} r={r} half="front" />}
    </g>
  )
}

export function Scene({ step }: { step: Step }) {
  const focus = new Set(step.focus ?? [])
  const top = step.stack.length - 1
  const code = step.exitCode

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 3)}
      className="h-auto w-full"
      role="img"
      aria-label={`Main thread: ${step.stack.map((f) => f.label).join(', ') || 'idle'}. libuv: ${
        step.libuv.map((j) => j.label).join(', ') || 'nothing'
      }. Waiting: ${step.queue.map((q) => q.label).join(', ') || 'nothing'}. Listeners: ${HANDLER_ORDER.map(
        (h) => `${HANDLER_LABEL[h]} ${step.handlers[h]}`,
      ).join(', ')}. Exit code ${code ?? 'not set'}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />

      <IsoPad {...MAIN} tone="stack" label="main thread" active={focus.has('main')} />
      <IsoPad {...LIBUV} tone="webapi" label="libuv" active={focus.has('libuv')} />
      <IsoPad {...EXIT} tone="neutral" label="exit code" active={focus.has('exit')} />
      <IsoPad {...QUEUE} tone="macro" label="waiting" active={focus.has('queue')} />
      <IsoPad {...HANDLERS} tone="neutral" label="process.on" active={focus.has('handlers')} />

      {/* Main thread: frames pile up; the top one runs. */}
      <AnimatePresence>
        {step.stack.map((f, i) => (
          <Carrier
            key={`main-${f.id}`}
            item={f}
            at={{ x: MAIN.x, y: MAIN.y, z: i * FRAME_STEP }}
            size={FRAME}
            tone={f.id === 'script' ? 'neutral' : 'stack'}
            active={i === top}
            enterFrom={{ x: 0, y: 0, z: 2.5 }}
            exitTo={{ x: 0, y: 0, z: 2.5 }}
          />
        ))}
      </AnimatePresence>

      {/* libuv: the file open the OS is working on. */}
      <AnimatePresence>
        {step.libuv.map((j) => (
          <IsoBlock
            key={`libuv-${j.id}`}
            at={{ x: LIBUV.x + 0.4, y: LIBUV.y + 0.5, z: 0 }}
            w={2.2}
            d={2}
            h={0.6}
            tone="webapi"
            label={j.label}
            active
            enterFrom={{ x: -4, y: 0, z: 1.5 }}
            exitTo={{ x: -3, y: 4.5, z: 1 }}
          />
        ))}
      </AnimatePresence>

      {/* Exit code the process would report right now. */}
      <Carrier
        item={{ id: 'code', label: code === undefined ? 'unset: 0' : `code ${code}`, err: code !== undefined && code !== 0 }}
        at={{ x: EXIT.x + 0.4, y: EXIT.y + 0.5, z: 0 }}
        size={{ w: 2.2, d: 2, h: 0.45 }}
        tone="neutral"
        active={focus.has('exit')}
      />

      {/* Waiting lane: queued callbacks and rejections nobody has handled. */}
      <AnimatePresence>
        {step.queue.map((q, i) => (
          <Carrier
            key={`queue-${q.id}`}
            item={q}
            at={{ x: slotX(i), y: QUEUE.y + 0.25, z: 0 }}
            size={ITEM}
            tone="macro"
            enterFrom={{ x: 3, y: -3, z: 1.5 }}
            exitTo={{ x: 0, y: -4, z: 2 }}
          />
        ))}
      </AnimatePresence>

      {/* process.on listeners. */}
      {HANDLER_ORDER.map((h, i) => (
        <IsoBlock
          key={`handler-${h}`}
          at={{ x: slotX(i), y: HANDLERS.y + 0.3, z: 0 }}
          {...PLATE}
          tone={handlerTone[step.handlers[h]]}
          label={HANDLER_LABEL[h]}
          labelOn="top"
          active={step.handlers[h] === 'firing'}
        />
      ))}
    </svg>
  )
}
