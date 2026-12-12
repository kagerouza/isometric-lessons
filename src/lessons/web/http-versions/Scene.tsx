import { AnimatePresence, motion } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, IsoRing, viewBoxFor, type ShadeName } from '../../../iso'
import type { Path, Req, Step, Where } from './steps'

/*
 * Floor plan (world units), 12.6 × 9.8. Client on the left, server on the right, the connection between them.
 * Two rows: HTTP/1.1 at the back, HTTP/2 (later HTTP/3) in front.
 *
 *   row          y 0.3..4.5 (http/1.1)   y 5.3..9.5 (http/2)
 *   client pad   x 0.3..3.9
 *   connection   x 4.2..8.4    the lane a request travels along; a lost packet is a small ring at its front edge
 *   server pad   x 8.7..12.3
 *
 * Each request is a block with a fixed slot (slow, a, b from back to front) that slides between client, lane and
 * server, then back to the client when answered. Ids stay the same, so blocks fly rather than reappear.
 */
const COLS = 12.6
const ROWS = 9.8
const ROW_Y = { h1: 0.3, h2: 5.3 }
const ROW_D = 4.2
const SLOT: Record<Path, number> = { slow: 0, a: 1, b: 2 }
const X: Record<Where, number> = { client: 0.6, done: 0.6, lane: 4.8, server: 9.0 }
const BLOCK = { w: 3.0, d: 0.75, h: 0.3 }
const LABEL: Record<Path, string> = { slow: '/slow', a: '/a', b: '/b' }

export function Scene({ step }: { step: Step }) {
  const { h1, h2, focus, lost, quic } = step

  const at = (row: 'h1' | 'h2', r: Req) => ({ x: X[r.at], y: ROW_Y[row] + 0.4 + SLOT[r.id] * 1.05, z: 0 })
  const tone = (row: 'h1' | 'h2', r: Req): ShadeName => {
    if (r.at === 'done') return 'micro'
    if (row === 'h2' && lost && r.at === 'lane' && (!quic || r.id === 'slow')) return 'webapi'
    if (r.at === 'server') return 'stack'
    if (r.at === 'lane') return 'macro'
    return 'neutral'
  }
  const blocks = [
    ...h1.map((r) => ({ row: 'h1' as const, r })),
    ...h2.map((r) => ({ row: 'h2' as const, r })),
  ].sort((p, q) => {
    const a = at(p.row, p.r)
    const b = at(q.row, q.r)
    return a.x + a.y - (b.x + b.y)
  })

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 1.8)}
      className="h-auto w-full"
      role="img"
      aria-label={`HTTP/1.1: ${h1.map((r) => `${LABEL[r.id]} ${r.at}`).join(', ')}.${
        h2.length ? ` ${quic ? 'HTTP/3' : 'HTTP/2'}: ${h2.map((r) => `${LABEL[r.id]} ${r.at}`).join(', ')}.` : ''
      }${lost ? ' A packet was lost.' : ''}`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={0.3} y={ROW_Y.h1} w={3.6} d={ROW_D} tone="neutral" label="client" />
      <IsoPad x={4.2} y={ROW_Y.h1} w={4.2} d={ROW_D} tone="macro" label="http/1.1 · 1 tcp" active={h1.some((r) => r.at === 'lane')} />
      <IsoPad x={8.7} y={ROW_Y.h1} w={3.6} d={ROW_D} tone="neutral" label="server" />

      {h2.length > 0 && (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.26 }}>
          <IsoPad x={0.3} y={ROW_Y.h2} w={3.6} d={ROW_D} tone="neutral" label="client" />
          <IsoPad
            x={4.2}
            y={ROW_Y.h2}
            w={4.2}
            d={ROW_D}
            tone={lost && !quic ? 'webapi' : 'macro'}
            label={quic ? 'http/3 · quic over udp' : 'http/2 · 1 tcp'}
            active={h2.some((r) => r.at === 'lane' || r.at === 'server')}
          />
          <IsoPad x={8.7} y={ROW_Y.h2} w={3.6} d={ROW_D} tone="neutral" label="server" />
        </motion.g>
      )}

      {lost && <IsoRing cx={6.3} cy={ROW_Y.h2 + 3.75} r={0.3} spinning={false} tone="alert" />}

      <AnimatePresence>
        {blocks.map(({ row, r }) => (
          <IsoBlock
            key={`${row}-${r.id}`}
            at={at(row, r)}
            w={BLOCK.w}
            d={BLOCK.d}
            h={BLOCK.h}
            tone={tone(row, r)}
            label={r.stream ? `${LABEL[r.id]} #${r.stream}` : LABEL[r.id]}
            labelOn="top"
            active={focus.includes(`${row}-${r.id}`)}
          />
        ))}
      </AnimatePresence>

    </svg>
  )
}
