import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, IsoRing, viewBoxFor, type ShadeName } from '../../../iso'
import type { Slice, Step } from './steps'

/*
 * Floor plan (world units), 13 × 6.
 *
 *   back row    y 0.3..2.7   the primary key index, newest ids first: ten slices of 10 000 entries along +x
 *   middle      y 2.9..3.7   counter plate: rows the scan produced · rows returned
 *   front row   y 4.1..5.9   the feed a reader pages through: the newest ids as blocks along +x
 *
 * Feed blocks are keyed by id, so when a new post arrives the others slide one place to the right.
 */
const COLS = 13
const ROWS = 6
const SLICE_X = (i: number) => 0.6 + i * 1.15
const FEED_X = (i: number) => 0.6 + i * 1.65

const SLICE_TONE: Record<Slice, ShadeName> = { idle: 'neutral', read: 'macro', thrown: 'webapi' }
const MARK_TONE = { page: 'micro', repeat: 'webapi', new: 'stack' } as const

export function Scene({ step }: { step: Step }) {
  const { slices, hit, scan, list, marks } = step
  const repeat = list.findIndex((id) => marks[id] === 'repeat')

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 1.6)}
      className="h-auto w-full"
      role="img"
      aria-label={`${scan ? `Scan produced ${scan.read} rows and returned ${scan.returned}. ` : ''}Feed: ${list
        .map((id) => (marks[id] ? `${id} (${marks[id]})` : `${id}`))
        .join(', ')}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={0.3} y={0.3} w={12} d={2.4} tone="macro" label="posts_pkey · newest first" />
      <IsoPad x={0.3} y={4.1} w={12} d={1.8} tone="neutral" label="the feed" active={Object.keys(marks).length > 0} />

      {slices.map((s, i) => (
        <IsoBlock
          key={`slice-${i}`}
          at={{ x: SLICE_X(i), y: 0.8, z: 0 }}
          w={1}
          d={1.4}
          h={0.3}
          tone={SLICE_TONE[s]}
          label={`${100 - i * 10}k`}
          labelOn="top"
        />
      ))}
      <AnimatePresence>
        {hit !== undefined && (
          <IsoBlock
            key="hit"
            at={{ x: SLICE_X(hit) + 0.65, y: 0.8, z: 0.3 }}
            w={0.35}
            d={1.4}
            h={0.5}
            tone="micro"
            active
            enterFrom={{ x: 0, y: 0, z: 1.2 }}
            exitTo={{ x: 0, y: 0, z: 1.2 }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {scan && (
          <IsoBlock
            key={`scan-${scan.read}`}
            at={{ x: 0.6, y: 2.9, z: 0 }}
            w={5.6}
            d={0.8}
            h={0.2}
            tone={scan.read === scan.returned ? 'micro' : 'webapi'}
            label={`read ${scan.read} · returned ${scan.returned}`}
            labelOn="top"
            enterFrom={{ x: 0, y: 0, z: 1 }}
            exitTo={{ x: 0, y: 0, z: 1 }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {list.map((id, i) => (
          <IsoBlock
            key={`post-${id}`}
            at={{ x: FEED_X(i), y: 4.4, z: 0 }}
            w={1.5}
            d={1.2}
            h={0.5}
            tone={marks[id] ? MARK_TONE[marks[id]] : 'neutral'}
            label={String(id)}
            active={marks[id] === 'new'}
            enterFrom={{ x: 0, y: 0, z: 1.5 }}
            exitTo={{ x: 0, y: 0, z: 1.5 }}
          />
        ))}
      </AnimatePresence>
      {repeat >= 0 && <IsoRing cx={FEED_X(repeat) + 0.75} cy={5} r={1} spinning={false} tone="alert" />}
    </svg>
  )
}
