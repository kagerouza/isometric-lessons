import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, IsoRing, viewBoxFor, type ShadeName } from '../../../iso'
import type { IndexUse, Step } from './steps'

/*
 * Floor plan (world units), 12 × 9. Three pads step (+3.8, −2.6) so they read nearly level on screen: the query on the
 * left, the events table in the middle, its indexes on the right.
 *
 *   query     x 0.3..3.5   y 5.2..8.2   condition plate, the scan the plan chose, the result
 *   events    x 4.1..7.3   y 2.6..6.6   six heap pages (2 × 3), a green mark on each when only matching rows are
 *                                      fetched; a JSON document lifted out in front
 *   indexes   x 7.9..11.1  y 0.0..3.0   the GIN index (block) and the expression B-tree (plate)
 */
const COLS = 12
const ROWS = 9
const PAD = {
  query: { x: 0.3, y: 5.2 },
  events: { x: 4.1, y: 2.6 },
  indexes: { x: 7.9, y: 0 },
}
const PAGES = [0, 1, 2, 3, 4, 5].map((i) => ({ id: i, col: i % 3, row: Math.floor(i / 3) }))

const INDEX_TONE: Record<IndexUse, ShadeName> = { rest: 'macro', used: 'stack', skipped: 'neutral', none: 'neutral' }

export function Scene({ step }: { step: Step }) {
  const { cond, scan, result, heap, doc, gin, btree, alert } = step
  const e = PAD.events
  const q = PAD.query
  const ix = PAD.indexes

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2)}
      className="h-auto w-full"
      role="img"
      aria-label={`${cond ? `Query ${cond}` : 'No query yet'}${scan ? `, ${scan.label}` : ''}${
        result ? `, ${result}` : ''
      }. Heap: ${heap === 'scan' ? 'every row read' : heap === 'hit' ? 'only matching rows fetched' : 'at rest'}. GIN index: ${gin}. Expression B-tree: ${btree}.${
        doc ? ` Document: ${doc}.` : ''
      }`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={q.x} y={q.y} w={3.2} d={3} tone="stack" label="query" active={!!cond} />
      <IsoPad x={e.x} y={e.y} w={3.2} d={4} tone="macro" label="events" active />
      <IsoPad x={ix.x} y={ix.y} w={3.2} d={3} tone="macro" label="indexes" active={gin === 'used' || btree === 'used'} />

      {/* Back to front by x + y: indexes, events, query. */}
      <IsoBlock
        at={{ x: ix.x + 0.1, y: ix.y + 0.3, z: 0 }}
        w={3}
        d={1.1}
        h={0.5}
        tone={INDEX_TONE[gin]}
        label="GIN path_ops"
        active={gin === 'used'}
      />
      <AnimatePresence>
        {btree !== 'none' && (
          <IsoBlock
            key="btree"
            at={{ x: ix.x + 0.1, y: ix.y + 1.9, z: 0 }}
            w={3}
            d={0.8}
            h={0.3}
            tone={INDEX_TONE[btree]}
            label="btree ->>type"
            labelOn="top"
            active={btree === 'used'}
            enterFrom={{ x: 0, y: 0, z: 1.2 }}
            exitTo={{ x: 0, y: 0, z: 1.2 }}
          />
        )}
      </AnimatePresence>

      {alert && heap === 'scan' && <IsoRing cx={e.x + 1.6} cy={e.y + 1.4} r={1.9} spinning={false} tone="alert" />}
      {PAGES.map((p) => {
        const at = { x: e.x + 0.35 + p.col * 0.95, y: e.y + 0.3 + p.row * 1.05 }
        return (
          <g key={`page-${p.id}`}>
            <IsoBlock
              at={{ ...at, z: 0 }}
              w={0.75}
              d={0.8}
              h={0.5}
              tone={heap === 'scan' ? 'webapi' : 'macro'}
              active={heap === 'scan'}
            />
            <AnimatePresence>
              {heap === 'hit' && (
                <IsoBlock
                  key={`match-${p.id}`}
                  at={{ x: at.x + 0.18, y: at.y + 0.2, z: 0.5 }}
                  w={0.4}
                  d={0.4}
                  h={0.12}
                  tone="micro"
                  enterFrom={{ x: 0, y: 0, z: 0.8 }}
                  exitTo={{ x: 0, y: 0, z: 0.8 }}
                />
              )}
            </AnimatePresence>
          </g>
        )
      })}
      <AnimatePresence>
        {doc && (
          <IsoBlock
            key="doc"
            at={{ x: e.x + 0.2, y: e.y + 2.7, z: 0 }}
            w={2.8}
            d={0.8}
            h={0.2}
            tone="macro"
            label={doc}
            labelOn="top"
            enterFrom={{ x: 0, y: -1.5, z: 0.8 }}
            exitTo={{ x: 0, y: -1.5, z: 0.8 }}
          />
        )}
      </AnimatePresence>

      {alert && heap !== 'scan' && <IsoRing cx={q.x + 1.6} cy={q.y + 1.5} r={1.7} spinning={false} tone="alert" />}
      <AnimatePresence>
        {cond && (
          <IsoBlock
            key={`cond-${cond}`}
            at={{ x: q.x + 0.2, y: q.y + 0.2, z: 0 }}
            w={2.8}
            d={0.75}
            h={0.2}
            tone="stack"
            label={cond}
            labelOn="top"
            enterFrom={{ x: 0, y: 0, z: 1 }}
            exitTo={{ x: 0, y: 0, z: 1 }}
          />
        )}
        {scan && (
          <IsoBlock
            key={`scan-${scan.label}`}
            at={{ x: q.x + 0.2, y: q.y + 1.1, z: 0 }}
            w={2.8}
            d={0.75}
            h={0.2}
            tone={scan.cheap ? 'micro' : 'webapi'}
            label={scan.label}
            labelOn="top"
            enterFrom={{ x: 0, y: 0, z: 1 }}
            exitTo={{ x: 0, y: 0, z: 1 }}
          />
        )}
        {result && (
          <IsoBlock
            key={`result-${cond}-${result}`}
            at={{ x: q.x + 0.2, y: q.y + 2.0, z: 0 }}
            w={2.8}
            d={0.75}
            h={0.2}
            tone={alert && heap !== 'scan' ? 'webapi' : 'micro'}
            label={`→ ${result}`}
            labelOn="top"
            enterFrom={{ x: 0, y: 0, z: 1 }}
            exitTo={{ x: 0, y: 0, z: 1 }}
          />
        )}
      </AnimatePresence>
    </svg>
  )
}
