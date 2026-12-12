import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, viewBoxFor, type ShadeName } from '../../../iso'
import type { ChunkId, CompState, SlotState, Step } from './steps'

/*
 * Floor plan (world units), 13 × 9. Server on the back row, the response in the middle, the browser in front.
 *
 *   server     x 0.2..12.8, y 0.2..2.2   Feed (x 0.5) · Weather (x 4.6) · News (x 8.8)
 *   response   three time pads at y 3.0..4.6: ~0 s x 0.2..4.0 · ~1 s x 4.4..8.2 · ~2 s x 8.6..12.8
 *              chunk blocks inside them at y 3.3 (positions in CHUNK)
 *   browser    x 0.2..12.8, y 5.4..8.6   page rows at x 0.5 (w 5.6), y 5.6 / 6.3 / 7.0 / 7.7;
 *                                         hidden divs at x 7.0 on the slot rows until $RC moves them
 */
const COLS = 13
const ROWS = 9

const COMP_TONE: Record<CompState, ShadeName> = { idle: 'neutral', render: 'stack', wait: 'webapi', done: 'micro' }
const COMPS = [
  { id: 'feed', x: 0.5, w: 2.6, label: 'Feed' },
  { id: 'weather', x: 4.6, w: 3, label: 'Weather 1s' },
  { id: 'news', x: 8.8, w: 3, label: 'News 2s' },
] as const

const CHUNK: Record<ChunkId, { x: number; w: number; label: string }> = {
  shell: { x: 0.4, w: 2.0, label: 'HTML' },
  rsc: { x: 2.5, w: 1.3, label: 'RSC' },
  'w-row': { x: 4.6, w: 1.2, label: '9:' },
  'w-html': { x: 5.9, w: 2.1, label: 'S:0 $RC' },
  'n-row': { x: 8.8, w: 1.0, label: 'a:' },
  'n-html': { x: 9.9, w: 1.8, label: 'S:1 $RC' },
  end: { x: 11.8, w: 0.9, label: 'end' },
}

const ROW_Y = [5.6, 6.3, 7.0, 7.7]
const SLOT = [
  { fallback: 'Loading weather…', content: 'Sunny, 21°' },
  { fallback: 'Loading news…', content: '3 new stories' },
]
const PLATE = { x: 0.5, w: 5.6, d: 0.55, h: 0.15 }
const HIDDEN_X = 7.0

function slotBlocks(i: number, s: SlotState) {
  const y = ROW_Y[2 + i]
  const blocks = []
  if (s === 'fallback' || s === 'hidden') {
    blocks.push(
      <IsoBlock
        key={`fb-${i}`}
        at={{ x: PLATE.x, y, z: 0 }}
        w={PLATE.w}
        d={PLATE.d}
        h={PLATE.h}
        tone="neutral"
        label={SLOT[i].fallback}
        labelOn="top"
        enterFrom={{ x: 0, y: -2, z: 1 }}
        exitTo={{ x: 0, y: 0, z: 1 }}
      />,
    )
  }
  if (s === 'hidden' || s === 'shown') {
    const shown = s === 'shown'
    blocks.push(
      <IsoBlock
        key={`content-${i}`}
        at={{ x: shown ? PLATE.x : HIDDEN_X, y, z: 0 }}
        w={PLATE.w}
        d={PLATE.d}
        h={PLATE.h}
        tone={shown ? 'micro' : 'neutral'}
        label={shown ? SLOT[i].content : `hidden S:${i} ${SLOT[i].content}`}
        labelOn="top"
        active={!shown}
        enterFrom={{ x: 0, y: -3, z: 1.5 }}
      />,
    )
  }
  return blocks
}

export function Scene({ step }: { step: Step }) {
  const { server, chunks, fresh, shell, slots, closed } = step
  const freshIn = (from: number, to: number) => fresh.some((c) => CHUNK[c].x >= from && CHUNK[c].x < to)
  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Server: Feed ${server.feed}, Weather ${server.weather}, News ${server.news}. Chunks received: ${
        chunks.join(', ') || 'none'
      }${closed ? ', stream closed' : ''}. Browser: weather slot ${slots[0]}, news slot ${slots[1]}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={0.2} y={0.2} w={12.6} d={2} tone="neutral" label="server render" active={!closed} />
      <IsoPad x={0.2} y={3} w={3.8} d={1.6} tone="webapi" label="~0 s" active={freshIn(0, 4.4)} />
      <IsoPad x={4.4} y={3} w={3.8} d={1.6} tone="webapi" label="~1 s" active={freshIn(4.4, 8.6)} />
      <IsoPad x={8.6} y={3} w={4.2} d={1.6} tone="webapi" label="~2 s" active={freshIn(8.6, 13)} />
      <IsoPad x={0.2} y={5.4} w={12.6} d={3.2} tone="micro" label="browser" active={shell} />

      {COMPS.map((c) => (
        <IsoBlock
          key={`server-${c.id}`}
          at={{ x: c.x, y: 0.5, z: 0 }}
          w={c.w}
          d={1.3}
          h={0.7}
          tone={COMP_TONE[server[c.id]]}
          label={c.label}
          active={server[c.id] === 'render' || server[c.id] === 'wait'}
        />
      ))}

      <AnimatePresence>
        {chunks.map((id) => {
          const c = CHUNK[id]
          return (
            <IsoBlock
              key={`chunk-${id}`}
              at={{ x: c.x, y: 3.3, z: 0 }}
              w={c.w}
              d={1}
              h={0.35}
              tone={fresh.includes(id) ? 'webapi' : 'micro'}
              label={c.label}
              labelOn="top"
              active={fresh.includes(id)}
              enterFrom={{ x: 0, y: -2.5, z: 1.5 }}
            />
          )
        })}
      </AnimatePresence>

      <AnimatePresence>
        {shell &&
          ['<nav>My app</nav>', '<h1>Feed</h1>'].map((label, i) => (
            <IsoBlock
              key={`shell-${i}`}
              at={{ x: PLATE.x, y: ROW_Y[i], z: 0 }}
              w={PLATE.w}
              d={PLATE.d}
              h={PLATE.h}
              tone="micro"
              label={label}
              labelOn="top"
              enterFrom={{ x: 0, y: -2, z: 1 }}
            />
          ))}
        {slotBlocks(0, slots[0])}
        {slotBlocks(1, slots[1])}
      </AnimatePresence>
    </svg>
  )
}
