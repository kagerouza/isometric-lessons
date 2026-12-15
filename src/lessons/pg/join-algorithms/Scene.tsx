import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, IsoRing, viewBoxFor, type ShadeName } from '../../../iso'
import type { Side, Step, Use } from './steps'

/*
 * Floor plan (world units), 12 × 9. Three pads step (+3.8, −2.6) so they read nearly level on screen: users on the
 * left, the join node in the middle, orders on the right. A planner setting, when one is changed, is a plate on the
 * empty back-left corner.
 *
 *   setting     x 0.3..3.5   y 2.6..3.4   plate (enable_hashjoin = off)
 *   users       x 0.3..3.5   y 5.2..8.2   table block + plate: what the plan read from it
 *   join        x 4.1..7.3   y 2.6..6.6   algorithm block, how-it-works plate, result plate
 *   orders      x 7.9..11.1  y 0.0..3.0   table block, the user_id index plate, plate: what the plan read
 */
const COLS = 12
const ROWS = 9
const PAD = {
  users: { x: 0.3, y: 5.2 },
  join: { x: 4.1, y: 2.6 },
  orders: { x: 7.9, y: 0 },
}

const USE_TONE: Record<Use, ShadeName> = { rest: 'macro', read: 'micro', waste: 'webapi', idle: 'neutral' }

export function Scene({ step }: { step: Step }) {
  const { algo, how, result, users, orders, index, setting, wasted } = step
  const j = PAD.join

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.2)}
      className="h-auto w-full"
      role="img"
      aria-label={`${algo ?? 'No join yet'}${how ? `, ${how}` : ''}${result ? `, ${result}` : ''}. users: ${
        users.plate
      }. orders: ${orders.plate}, index on user_id ${index ? 'present' : 'dropped'}.${
        setting ? ` Setting: ${setting}.` : ''
      }`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={PAD.users.x} y={PAD.users.y} w={3.2} d={3} tone="macro" label="users" active={users.use !== 'idle'} />
      <IsoPad x={j.x} y={j.y} w={3.2} d={4} tone="stack" label="join" active={!!algo} />
      <IsoPad x={PAD.orders.x} y={PAD.orders.y} w={3.2} d={3} tone="macro" label="orders" active={orders.use !== 'idle'} />

      {/* Back to front by x + y: orders (7.9), setting (2.9), join (6.7), users (5.5, its plates in front). */}
      <TableStack at={PAD.orders} rows="30 000 rows" side={orders} index={index} />

      <AnimatePresence>
        {setting && (
          <IsoBlock
            key="setting"
            at={{ x: 0.3, y: 2.6, z: 0 }}
            w={3.2}
            d={0.8}
            h={0.2}
            tone="stack"
            label={setting}
            labelOn="top"
            enterFrom={{ x: 0, y: 0, z: 1 }}
            exitTo={{ x: 0, y: 0, z: 1 }}
          />
        )}
      </AnimatePresence>

      {wasted && <IsoRing cx={j.x + 1.6} cy={j.y + 2.2} r={1.9} spinning={false} tone="alert" />}
      <AnimatePresence>
        {algo && (
          <IsoBlock
            key={`algo-${algo}`}
            at={{ x: j.x + 0.2, y: j.y + 0.3, z: 0 }}
            w={2.8}
            d={1.2}
            h={0.7}
            tone="stack"
            label={algo}
            active
            enterFrom={{ x: 0, y: 0, z: 1.2 }}
            exitTo={{ x: 0, y: 0, z: 1.2 }}
          />
        )}
      </AnimatePresence>
      {how && (
        <IsoBlock
          at={{ x: j.x + 0.2, y: j.y + 1.8, z: 0 }}
          w={2.8}
          d={0.8}
          h={0.2}
          tone={wasted ? 'webapi' : 'macro'}
          label={how}
          labelOn="top"
        />
      )}
      <AnimatePresence>
        {result && (
          <IsoBlock
            key={`result-${result}`}
            at={{ x: j.x + 0.2, y: j.y + 2.9, z: 0 }}
            w={2.8}
            d={0.8}
            h={0.2}
            tone="micro"
            label={`→ ${result}`}
            labelOn="top"
            enterFrom={{ x: 0, y: -1, z: 0.6 }}
            exitTo={{ x: 0, y: 0, z: 0.8 }}
          />
        )}
      </AnimatePresence>

      <TableStack at={PAD.users} rows="10 000 rows" side={users} />
    </svg>
  )
}

/** A table pad: the table (back), the index on it if any (middle), what the plan read from it (front). */
function TableStack({ at, rows, side, index }: { at: { x: number; y: number }; rows: string; side: Side; index?: boolean }) {
  const withIndex = index !== undefined
  return (
    <g>
      <IsoBlock
        at={{ x: at.x + 0.1, y: at.y + 0.2, z: 0 }}
        w={3}
        d={withIndex ? 0.9 : 1.2}
        h={0.5}
        tone="macro"
        label={rows}
      />
      {withIndex && (
        <IsoBlock
          at={{ x: at.x + 0.1, y: at.y + 1.25, z: 0 }}
          w={3}
          d={0.6}
          h={0.15}
          tone={index ? 'macro' : 'neutral'}
          label={index ? 'user_id index' : 'index dropped'}
          labelOn="top"
        />
      )}
      <IsoBlock
        at={{ x: at.x + 0.1, y: at.y + 2.0, z: 0 }}
        w={3}
        d={0.7}
        h={0.15}
        tone={USE_TONE[side.use]}
        label={side.plate}
        labelOn="top"
        active={side.use === 'waste'}
      />
    </g>
  )
}
