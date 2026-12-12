import { AnimatePresence, motion } from 'motion/react'
import { IsoArrow, IsoBlock, IsoGrid, IsoLink, IsoPad, IsoRing, shades, viewBoxFor, type Point3, type ShadeName } from '../../../iso'
import type { ArrowEnd, MemoId, MemoState, NodeId, NodeState, Step } from './steps'

/*
 * Floor plan (world units, 1 = one tile). COLS 12 × ROWS 10.
 *
 *   route tree (left)     layout (0.6, 0.6) → page (1.8, 2.8) → Avatar (3.0, 5.0), blocks 2.8 × 1.2;
 *                         each level further forward, joined with IsoLink
 *   route handler (back)  pad x 7..11.4, y 0.4..2.4; one block for /api/plan with its hit count
 *   request memo (right)  pad x 7..11.4, y 3.6..7.2; one plate per key: getUser('1') at y 4.0,
 *                         GET /api/plan at y 5.6 (w 3.8); a coral ring marks a miss
 *   requests (front row)  pad x 0.4..7.6, y 8..9.8; one block per request
 */
const COLS = 12
const ROWS = 10

const NODE = { w: 2.8, d: 1.2, h: 0.6 }
const NODE_AT: Record<NodeId, { x: number; y: number }> = {
  layout: { x: 0.6, y: 0.6 },
  page: { x: 1.8, y: 2.8 },
  avatar: { x: 3.0, y: 5.0 },
}
const NODE_LABEL: Record<NodeId, string> = { layout: 'layout', page: 'page', avatar: 'Avatar' }

const HANDLER_PAD = { x: 7, y: 0.4, w: 4.4, d: 2.0 }
const HANDLER = { x: 7.4, y: 0.8, w: 3.6, d: 1.2, h: 0.7 }
const MEMO_PAD = { x: 7, y: 3.6, w: 4.4, d: 3.6 }
const PLATE = { x: 7.3, w: 3.8, d: 1.1, h: 0.18 }
const PLATE_Y: Record<MemoId, number> = { user: 4.0, plan: 5.6 }
const PLATE_LABEL: Record<MemoId, string> = { user: "getUser('1')", plan: 'GET /api/plan' }
const REQ_PAD = { x: 0.4, y: 8, w: 7.2, d: 1.8 }
const REQ = { w: 3, d: 1.2, h: 0.5 }

const nodeTone: Record<NodeState, ShadeName> = { idle: 'neutral', render: 'stack', done: 'micro' }
const memoTone: Record<MemoState, ShadeName> = { run: 'stack', hit: 'macro', stored: 'macro', gone: 'neutral' }

const nodeCentre = (id: NodeId, z = 0): Point3 => ({ x: NODE_AT[id].x + NODE.w / 2, y: NODE_AT[id].y + NODE.d / 2, z })
const plateCentre = (id: MemoId): Point3 => ({ x: PLATE.x + PLATE.w / 2, y: PLATE_Y[id] + PLATE.d / 2, z: PLATE.h })

function anchor(end: ArrowEnd): Point3 {
  if (end === 'handler') return { x: HANDLER.x + HANDLER.w / 2, y: HANDLER.y + HANDLER.d / 2, z: HANDLER.h }
  if (end === 'user' || end === 'plan') return plateCentre(end)
  return nodeCentre(end, NODE.h)
}

const arrowColor = { run: shades.stack.top, hit: shades.macro.top, net: shades.webapi.top }

export function Scene({ step, stepIndex }: { step: Step; stepIndex: number }) {
  const misses = step.memo.filter((e) => e.state === 'run')
  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Route tree: layout ${step.tree.layout}, page ${step.tree.page}, Avatar ${step.tree.avatar}. Request memo: ${
        step.memo.map((e) => `${PLATE_LABEL[e.id]} ${e.state}`).join(', ') || 'empty'
      }. /api/plan hits: ${step.hits}. Requests: ${step.requests.map((r) => `#${r.id} ${r.state}`).join(', ') || 'none'}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />

      <IsoPad {...HANDLER_PAD} tone="webapi" label="route handler" active={!!step.handlerRunning} />
      <IsoPad {...MEMO_PAD} tone="macro" label="request memo" active={step.memoLive} />
      <IsoPad {...REQ_PAD} tone="webapi" label="requests" active={step.requests.some((r) => r.state === 'live')} />

      {/* Tree edges first so the blocks cover their ends. */}
      <IsoLink from={nodeCentre('layout')} to={nodeCentre('page')} color={shades.neutral.edge} />
      <IsoLink from={nodeCentre('page')} to={nodeCentre('avatar')} color={shades.neutral.edge} />

      {(Object.keys(NODE_AT) as NodeId[]).map((id) => (
        <IsoBlock
          key={`node-${id}`}
          at={{ ...NODE_AT[id], z: 0 }}
          {...NODE}
          tone={nodeTone[step.tree[id]]}
          label={NODE_LABEL[id]}
          active={step.tree[id] === 'render'}
        />
      ))}

      <IsoBlock
        key="handler"
        at={{ x: HANDLER.x, y: HANDLER.y, z: 0 }}
        w={HANDLER.w}
        d={HANDLER.d}
        h={HANDLER.h}
        tone={step.handlerRunning ? 'stack' : 'webapi'}
        label={`/api/plan ×${step.hits}`}
        active={!!step.handlerRunning}
      />

      <AnimatePresence>
        {misses.map((e) => {
          const c = plateCentre(e.id)
          return (
            <motion.g key={`miss-${e.req}-${e.id}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <IsoRing cx={c.x} cy={c.y} r={1.25} spinning tone="alert" />
            </motion.g>
          )
        })}
      </AnimatePresence>

      <AnimatePresence>
        {step.memo.map((e) => (
          <IsoBlock
            key={`memo-${e.req}-${e.id}`}
            at={{ x: PLATE.x, y: PLATE_Y[e.id], z: 0 }}
            w={PLATE.w}
            d={PLATE.d}
            h={PLATE.h}
            tone={memoTone[e.state]}
            label={PLATE_LABEL[e.id]}
            labelOn="top"
            active={e.state === 'hit' || e.state === 'run'}
            enterFrom={{ x: 0, y: 0, z: 1.5 }}
            exitTo={{ x: 0, y: 0, z: -0.5 }}
          />
        ))}
      </AnimatePresence>

      <AnimatePresence>
        {step.requests.map((r) => (
          <IsoBlock
            key={`req-${r.id}`}
            at={{ x: REQ_PAD.x + 0.4 + (r.id - 1) * 3.4, y: REQ_PAD.y + 0.3, z: 0 }}
            {...REQ}
            tone={r.state === 'live' ? 'webapi' : 'neutral'}
            label={`GET /u/1 #${r.id}`}
            active={r.state === 'live'}
            enterFrom={{ x: -2, y: 0, z: 1 }}
          />
        ))}
      </AnimatePresence>

      <AnimatePresence>
        {step.arrow && (
          <IsoArrow
            key={`arrow-${stepIndex}`}
            from={anchor(step.arrow.from)}
            to={anchor(step.arrow.to)}
            color={arrowColor[step.arrow.kind]}
            arc={1.5}
          />
        )}
      </AnimatePresence>
    </svg>
  )
}
