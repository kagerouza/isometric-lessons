import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, IsoRing, viewBoxFor, type ShadeName } from '../../../iso'
import type { Editor, Step, Who } from './steps'

/*
 * Floor plan (world units), 12 × 9. Three pads step (+3.8, −2.6) so they read level on screen (the PostgreSQL
 * course's session layout): Ana's tab on the left, the docs table in the middle, Ben's tab on the right.
 *
 *   ana     x 0.3..3.5   y 5.2..8.6   the copy it loaded (back), its state plate (front)
 *   docs    x 4.1..7.3   y 2.6..6.6   the row with its version (back), the statement arriving (front plate)
 *   ben     x 7.9..11.1  y 0.0..3.4   same layout as ana
 */
const COLS = 12
const ROWS = 9
const PAD = {
  ana: { x: 0.3, y: 5.2 },
  docs: { x: 4.1, y: 2.6 },
  ben: { x: 7.9, y: 0 },
}

const STATE: Record<Editor['tone'], ShadeName> = {
  idle: 'neutral',
  loaded: 'macro',
  saving: 'stack',
  saved: 'micro',
  conflict: 'webapi',
}

export function Scene({ step }: { step: Step }) {
  const { ana, ben, row, stmt } = step
  const t = PAD.docs

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.2)}
      className="h-auto w-full"
      role="img"
      aria-label={`docs row: ${row.title}, version ${row.version}. ${ana.label}. ${ben.label}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={PAD.ana.x} y={PAD.ana.y} w={3.2} d={3.4} tone="macro" label="ana’s tab" active={ana.tone !== 'idle'} />
      <IsoPad x={t.x} y={t.y} w={3.2} d={4} tone="micro" label="docs" active />
      <IsoPad x={PAD.ben.x} y={PAD.ben.y} w={3.2} d={3.4} tone="macro" label="ben’s tab" active={ben.tone !== 'idle'} />

      {/* Back to front: ben, the table, then ana. */}
      <Side who="ben" editor={ben} />

      <IsoBlock
        key={`row-${row.version}`}
        at={{ x: t.x + 0.3, y: t.y + 1, z: 0 }}
        w={2.6}
        d={1.2}
        h={0.6}
        tone={row.tone === 'write' ? 'stack' : 'micro'}
        label={`${row.title} v${row.version}`}
        active={row.tone === 'write'}
      />

      <AnimatePresence>
        {stmt && (
          <IsoBlock
            key={stmt.id}
            at={{ x: t.x + 0.2, y: t.y + 3.1, z: 0 }}
            w={2.8}
            d={0.7}
            h={0.2}
            tone="stack"
            label={stmt.label}
            labelOn="top"
            enterFrom={stmt.by === 'ana' ? { x: -3.8, y: 2.6, z: 0.6 } : { x: 3.8, y: -2.6, z: 0.6 }}
            exitTo={{ x: 0, y: -1, z: 0.6 }}
          />
        )}
      </AnimatePresence>

      <Side who="ana" editor={ana} />
    </svg>
  )
}

function Side({ who, editor }: { who: Who; editor: Editor }) {
  const p = PAD[who]
  const { copy } = editor
  return (
    <>
      <AnimatePresence>
        {copy && (
          <IsoBlock
            key={`${who}-copy-${copy.version}`}
            at={{ x: p.x + 0.3, y: p.y + 0.4, z: 0 }}
            w={2.6}
            d={1.2}
            h={0.6}
            tone="macro"
            label={`${copy.title} v${copy.version}`}
            enterFrom={who === 'ana' ? { x: 3.8, y: -2.6, z: 1 } : { x: -3.8, y: 2.6, z: 1 }}
            exitTo={{ x: 0, y: 0, z: 1 }}
          />
        )}
      </AnimatePresence>
      <IsoBlock
        at={{ x: p.x + 0.2, y: p.y + 2.3, z: 0 }}
        w={2.8}
        d={0.7}
        h={0.15}
        tone={STATE[editor.tone]}
        label={editor.label}
        labelOn="top"
        active={editor.tone === 'saved'}
      />
      {editor.tone === 'conflict' && <IsoRing cx={p.x + 1.6} cy={p.y + 2.65} r={1.1} spinning={false} tone="alert" />}
    </>
  )
}
