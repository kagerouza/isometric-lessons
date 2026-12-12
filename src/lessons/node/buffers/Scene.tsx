import { AnimatePresence, motion } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, pts, shades, viewBoxFor, type ShadeName } from '../../../iso'
import { GROUPS, HEX, type ByteState, type Char, type Step } from './steps'

/*
 * Floor plan (world units). Three rows, back to front, all sharing one x axis so a
 * character always sits straight in front of its bytes:
 *
 *   bytes row     pad y 0.5..1.9, blocks at y 0.8   x 0.5..10.34 (10.94 once cut)
 *                 one dashed outline per character groups its bytes
 *   decoder       pad y 2.9..4.1 under the € bytes, appears with new StringDecoder
 *   string row    pad y 5.0..6.2, plates at y 5.2, each as wide as its bytes
 *
 * Bytes: w 0.75, 0.08 apart inside a character, 0.35 between characters. Cutting the
 * buffer slides bytes 8–9 right by 0.6.
 */
const COLS = 11.4
const ROWS = 7.3

const BW = 0.75
const BD = 0.8
const BH = 0.6
const IN_GAP = 0.08
const GROUP_GAP = 0.35
const X0 = 0.5
const CUT_SHIFT = 0.6
const CUT_AT = 8

const BYTES_Y = 0.8
const HELD_Y = 3.1
const STR_Y = 5.2
const PLATE_H = 0.25

/** x of every byte with the buffer whole; the cut adds CUT_SHIFT from byte 8 on. */
const BASE_X: number[] = (() => {
  const xs: number[] = []
  let x = X0
  GROUPS.forEach(([from, to], g) => {
    if (g > 0) x += GROUP_GAP
    for (let i = from; i <= to; i++) {
      if (i > from) x += IN_GAP
      xs.push(x)
      x += BW
    }
  })
  return xs
})()

const byteX = (i: number, cut: boolean) => BASE_X[i] + (cut && i >= CUT_AT ? CUT_SHIFT : 0)
const spanOf = (from: number, to: number, cut: boolean) => {
  const x = byteX(from, cut)
  return { x, w: byteX(to, cut) + BW - x }
}

const byteTone: Record<ByteState, ShadeName> = { idle: 'neutral', focus: 'stack', faded: 'neutral' }
const charTone: Record<Char['kind'], ShadeName> = { src: 'neutral', focus: 'stack', ok: 'micro', bad: 'neutral' }

/** Coral outline around a plate's top: this character came out broken. */
function BrokenRing({ x, w }: { x: number; w: number }) {
  const z = PLATE_H
  const m = 0.1
  return (
    <motion.polygon
      points={pts([
        { x: x - m, y: STR_Y - m, z },
        { x: x + w + m, y: STR_Y - m, z },
        { x: x + w + m, y: STR_Y + BD + m, z },
        { x: x - m, y: STR_Y + BD + m, z },
      ])}
      fill="none"
      stroke={shades.webapi.left}
      strokeWidth={2}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ delay: 0.25, duration: 0.2 }}
    />
  )
}

export function Scene({ step }: { step: Step }) {
  const { bytes, cut, chars, held } = step
  const bytesActive = !!bytes?.includes('focus')
  const strActive = chars.some((c) => c.kind !== 'src')
  const end = byteX(9, cut) + BW
  const euro = spanOf(7, 9, cut)
  const brokenShown = chars.some((c) => c.kind === 'bad')

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 1.5)}
      className="h-auto w-full"
      role="img"
      aria-label={`Buffer scene. Bytes: ${bytes ? HEX.join(' ') : 'none yet'}${cut ? ', cut after byte 8' : ''}. ${
        held ? `Decoder holds: ${held.map((i) => HEX[i]).join(' ') || 'nothing'}. ` : ''
      }String row: ${chars.map((c) => c.label).join('') || 'empty'}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />

      {/* Bytes row: one pad, or two once subarray has cut it into a and b. */}
      {cut ? (
        <>
          <IsoPad x={0.2} y={0.5} w={byteX(7, true) + BW} d={1.4} tone="neutral" label="a · 8 bytes" active={bytesActive} />
          <IsoPad x={byteX(8, true) - 0.2} y={0.5} w={end - byteX(8, true) + 0.4} d={1.4} tone="neutral" label="b · 2 bytes" active={bytesActive} />
        </>
      ) : (
        <IsoPad x={0.2} y={0.5} w={end + 0.2} d={1.4} tone="neutral" label={step.bytesLabel} active={bytesActive} />
      )}

      {/* One outline per character; the € outline turns coral when the cut splits it. */}
      {bytes &&
        GROUPS.map(([from, to], g) => {
          const s = spanOf(from, to, cut)
          const split = cut && from < CUT_AT && to >= CUT_AT
          return (
            <IsoPad
              key={`group-${g}`}
              x={s.x - 0.08}
              y={BYTES_Y - 0.12}
              w={s.w + 0.16}
              d={BD + 0.24}
              tone={split ? 'webapi' : 'neutral'}
              active={split && brokenShown}
            />
          )
        })}

      <AnimatePresence>
        {bytes?.map((state, i) => (
          <motion.g
            key={`byte-${i}`}
            initial={{ opacity: 1 }}
            animate={{ opacity: state === 'faded' ? 0.4 : 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <IsoBlock
              at={{ x: byteX(i, cut), y: BYTES_Y, z: 0 }}
              w={BW}
              d={BD}
              h={BH}
              tone={byteTone[state]}
              label={HEX[i]}
              active={state === 'focus'}
              enterFrom={{ x: 0, y: 4.4, z: 1 }}
            />
          </motion.g>
        ))}
      </AnimatePresence>

      {/* The decoder's pocket for an unfinished character. */}
      <AnimatePresence>
        {held && (
          <motion.g key="decoder" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <IsoPad x={euro.x - 0.3} y={HELD_Y - 0.2} w={euro.w + 0.6} d={1.2} tone="macro" label="decoder" active={held.length > 0} />
          </motion.g>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {held?.map((i) => (
          <IsoBlock
            key={`held-${i}`}
            at={{ x: byteX(i, cut), y: HELD_Y, z: 0 }}
            w={BW}
            d={BD}
            h={BH}
            tone="macro"
            label={HEX[i]}
            active
            enterFrom={{ x: 0, y: HELD_Y - BYTES_Y, z: 0.5 }}
            exitTo={{ x: 0, y: STR_Y - HELD_Y, z: 0.3 }}
          />
        ))}
      </AnimatePresence>

      {/* String row: each character plate sits in front of the bytes it came from. */}
      <IsoPad x={0.2} y={STR_Y - 0.2} w={end + 0.2} d={1.2} tone="micro" label={step.strLabel} active={strActive} />
      <AnimatePresence>
        {chars.map((c) => {
          const s = spanOf(c.from, c.to, cut)
          return (
            <IsoBlock
              key={`char-${c.id}`}
              at={{ x: s.x, y: STR_Y, z: 0 }}
              w={s.w}
              d={BD}
              h={PLATE_H}
              tone={charTone[c.kind]}
              label={c.label}
              labelOn="top"
              active={c.kind === 'focus'}
              enterFrom={{ x: 0, y: -2, z: 1.2 }}
              exitTo={{ x: 0, y: 1.5, z: 0 }}
            />
          )
        })}
      </AnimatePresence>
      <AnimatePresence>
        {chars
          .filter((c) => c.kind === 'bad')
          .map((c) => (
            <BrokenRing key={`ring-${c.id}`} {...spanOf(c.from, c.to, cut)} />
          ))}
      </AnimatePresence>
    </svg>
  )
}
