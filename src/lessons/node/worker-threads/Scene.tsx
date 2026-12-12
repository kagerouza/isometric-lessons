import { AnimatePresence, motion } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, IsoRing, viewBoxFor } from '../../../iso'
import type { HeapItem, Step, Thread } from './steps'

/*
 * Floor plan (world units, 1 = one tile). Two threads side by side, the message port between them:
 *
 *   main thread   x 0..4.4,   y 0..2.2       port      x 4.8..6.9, y 0..6.6     worker thread  x 7.3..11.7, y 0..2.2
 *   main heap     x 0..4.4,   y 3..6.6                                          worker heap    x 7.3..11.7, y 3..6.6
 *   main loop     ring (2.2, 8.3)                                               worker loop    ring (9.5, 8.3)
 *
 * Heap values are thin plates (labels on top), one per row. A heap value keeps its id when it
 * changes, so a copy in the worker heap is a different block from the original in the main heap.
 */
const COLS = 11.7
const ROWS = 10

const MAIN_T = { x: 0, y: 0, w: 4.4, d: 2.2 }
const MAIN_H = { x: 0, y: 3, w: 4.4, d: 3.6 }
const PORT = { x: 4.8, y: 0, w: 2.1, d: 6.6 }
const WORK_T = { x: 7.3, y: 0, w: 4.4, d: 2.2 }
const WORK_H = { x: 7.3, y: 3, w: 4.4, d: 3.6 }

const PLATE = { w: 3.8, d: 0.72, h: 0.3 }
const rowY = (i: number) => 3.25 + i * 0.85
const MSG = { w: 1.6, d: 1.3, h: 0.5 }

function ThreadBlock({ zone, at, t }: { zone: string; at: { x: number; y: number }; t: Thread }) {
  return (
    <IsoBlock
      key={`${zone}-thread`}
      at={{ x: at.x + 0.3, y: at.y + 0.3, z: 0 }}
      w={3.8}
      d={1.6}
      h={0.7}
      tone={t.tone}
      label={t.label}
      active={t.tone !== 'neutral'}
    />
  )
}

function Heap({ zone, x, items }: { zone: string; x: number; items: HeapItem[] }) {
  return (
    <AnimatePresence>
      {items.map((it, i) => (
        <IsoBlock
          key={`${zone}-${it.id}`}
          at={{ x: x + 0.3, y: rowY(i), z: 0 }}
          {...PLATE}
          tone={it.tone}
          label={it.label}
          labelOn="top"
          enterFrom={zone === 'wheap' ? { x: -3, y: -2, z: 1.5 } : { x: 0, y: -2, z: 1.5 }}
          exitTo={{ x: 0, y: 0, z: 1.5 }}
        />
      ))}
    </AnimatePresence>
  )
}

export function Scene({ step }: { step: Step }) {
  const focus = new Set(step.focus ?? [])
  const hasWorker = !!step.worker

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Main thread: ${step.main.label}; heap: ${step.mainHeap.map((h) => h.label).join(', ') || 'empty'}. ${
        step.worker
          ? `Worker thread: ${step.worker.label}; heap: ${step.workerHeap.map((h) => h.label).join(', ') || 'empty'}.`
          : 'No worker.'
      } ${step.msgs.length ? `In flight: ${step.msgs.map((m) => m.label).join(', ')}.` : ''}`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />

      {/* Pads, back to front */}
      <IsoPad {...MAIN_T} tone="stack" label="main thread" active={focus.has('main')} />
      <IsoPad {...PORT} tone="macro" label="port" active={focus.has('port') || step.msgs.length > 0} />
      <motion.g initial={false} animate={{ opacity: hasWorker ? 1 : 0.25 }} transition={{ duration: 0.26 }}>
        <IsoPad {...WORK_T} tone="webapi" label="worker thread" active={focus.has('worker')} />
        <IsoPad {...WORK_H} tone="neutral" label="worker heap" active={focus.has('workerHeap')} />
        <IsoRing cx={9.5} cy={8.3} r={1} spinning={step.workerLoop} label="worker loop" />
      </motion.g>
      <IsoPad {...MAIN_H} tone="neutral" label="main heap" active={focus.has('mainHeap')} />
      <IsoRing cx={2.2} cy={8.3} r={1} spinning={step.mainLoop} label="main loop" />

      <ThreadBlock zone="main" at={MAIN_T} t={step.main} />
      <AnimatePresence>
        {step.worker && <ThreadBlock key="worker-thread" zone="worker" at={WORK_T} t={step.worker} />}
      </AnimatePresence>

      {/* Messages travel across the port: requests near the back, replies further forward. */}
      <AnimatePresence>
        {step.msgs.map((m) => (
          <IsoBlock
            key={`port-${m.id}`}
            at={{ x: PORT.x + 0.25, y: m.dir === 'in' ? 1.2 : 4.2, z: 0 }}
            {...MSG}
            tone="macro"
            label={m.label}
            labelOn="top"
            enterFrom={m.dir === 'in' ? { x: -3, y: 2, z: 1.5 } : { x: 3, y: 0, z: 1.5 }}
            exitTo={m.dir === 'in' ? { x: 3, y: 2, z: 1.5 } : { x: -3, y: 0, z: 1.5 }}
          />
        ))}
      </AnimatePresence>

      <Heap zone="mheap" x={MAIN_H.x} items={step.mainHeap} />
      <Heap zone="wheap" x={WORK_H.x} items={step.workerHeap} />

      <AnimatePresence>
        {step.timer && (
          <IsoBlock
            key="main-timer"
            at={{ x: 1.6, y: 7.7, z: 0 }}
            w={1.3}
            d={1.1}
            h={0.45}
            tone="macro"
            label="50ms"
            enterFrom={{ x: 0, y: -4, z: 2 }}
            exitTo={{ x: 0, y: -6, z: 2 }}
          />
        )}
      </AnimatePresence>
    </svg>
  )
}
