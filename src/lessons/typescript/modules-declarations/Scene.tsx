import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoLink, IsoPad, shades, viewBoxFor, type ShadeName } from '../../../iso'
import type { FileId, State, Step, SymId } from './steps'

/*
 * Floor plan (world units). Back row: the source files, level on screen (anti-diagonal).
 * Front row: what the checker holds, one symbol per name. Each declaration of a symbol adds a
 * thin layer on top of it, so a merged interface is a stack of layers.
 *
 *   files     tiny-slug.js (2.2, 5.6) · vendor.d.ts (4.6, 3.2) · main.ts (7.0, 0.8)   2.8 × 1.4 × 0.6
 *   symbols   slug() (5.3, 8.7) · Opts (7.7, 6.3) · Box (10.1, 3.9)                    2.8 × 1.4 × 0.5
 *   layers    2.4 × 1.0 × 0.45, stacked from z 0.5, labelled on the front face
 */
const COLS = 11.6
const ROWS = 9.6
const FILE = { w: 2.8, d: 1.4, h: 0.6 }
const SYM = { w: 2.8, d: 1.4, h: 0.5 }
const LAYER = { w: 2.4, d: 1.0, h: 0.45 }

const FILE_AT: Record<FileId, { x: number; y: number }> = {
  js: { x: 2.2, y: 5.6 },
  dts: { x: 4.6, y: 3.2 },
  main: { x: 7.0, y: 0.8 },
}
const SYM_AT: Record<SymId, { x: number; y: number }> = {
  slug: { x: 5.3, y: 8.7 },
  opts: { x: 7.7, y: 6.3 },
  box: { x: 10.1, y: 3.9 },
}
const FILE_LABEL: Record<FileId, string> = { js: 'tiny-slug.js', dts: 'vendor.d.ts', main: 'main.ts' }
const SYM_LABEL: Record<SymId, string> = { slug: 'slug()', opts: 'Opts', box: 'Box' }
const FILES: FileId[] = ['main', 'dts', 'js']
const SYMS: SymId[] = ['box', 'opts', 'slug']

const toneOf: Record<State, ShadeName> = {
  hidden: 'neutral',
  idle: 'neutral',
  type: 'macro',
  focus: 'stack',
  ok: 'micro',
  error: 'webapi',
}

const corner = (c: { x: number; y: number }, s: { w: number; d: number }, z = 0) => ({
  x: c.x - s.w / 2,
  y: c.y - s.d / 2,
  z,
})

export function Scene({ step }: { step: Step }) {
  const { files, syms, links } = step
  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Files: ${FILES.filter((f) => files[f] !== 'hidden')
        .map((f) => `${FILE_LABEL[f]} ${files[f]}`)
        .join(', ')}. Symbols: ${SYMS.filter((s) => syms[s].state !== 'hidden')
        .map((s) => `${SYM_LABEL[s]} { ${syms[s].layers.map((l) => l.label).join(', ')} } ${syms[s].state}`)
        .join(', ')}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />

      {FILES.map((f) => (
        <IsoPad key={`fslot-${f}`} {...corner(FILE_AT[f], FILE)} w={FILE.w} d={FILE.d} tone="neutral" />
      ))}
      {SYMS.map((s) => (
        <IsoPad key={`sslot-${s}`} {...corner(SYM_AT[s], SYM)} w={SYM.w} d={SYM.d} tone="neutral" />
      ))}

      <AnimatePresence>
        {links.map(([f, s]) => (
          <IsoLink
            key={`link-${f}-${s}`}
            from={{ ...FILE_AT[f], z: 0 }}
            to={{ ...SYM_AT[s], z: 0 }}
            color={shades[files[f] === 'focus' ? 'stack' : 'macro'].top}
            active={files[f] === 'focus'}
          />
        ))}
      </AnimatePresence>

      <AnimatePresence>
        {FILES.filter((f) => files[f] !== 'hidden').map((f) => (
          <IsoBlock
            key={`file-${f}`}
            at={corner(FILE_AT[f], FILE)}
            {...FILE}
            tone={toneOf[files[f]]}
            label={FILE_LABEL[f]}
            active={files[f] === 'focus' || files[f] === 'error'}
          />
        ))}
      </AnimatePresence>

      <AnimatePresence>
        {SYMS.filter((s) => syms[s].state !== 'hidden').flatMap((s) => {
          const { state, layers } = syms[s]
          return [
            <IsoBlock
              key={`sym-${s}`}
              at={corner(SYM_AT[s], SYM)}
              {...SYM}
              tone={toneOf[state]}
              label={SYM_LABEL[s]}
              active={state === 'focus' || state === 'error'}
            />,
            ...layers.map((l, i) => (
              <IsoBlock
                key={`layer-${s}-${l.id}`}
                at={corner(SYM_AT[s], LAYER, SYM.h + i * LAYER.h)}
                {...LAYER}
                tone={toneOf[l.state]}
                label={l.label}
                enterFrom={{ x: 0, y: 0, z: 1.5 }}
              />
            )),
          ]
        })}
      </AnimatePresence>
    </svg>
  )
}
