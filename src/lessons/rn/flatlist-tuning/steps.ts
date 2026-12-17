import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with React Native 0.89's real JavaScript under Jest (`node scripts/check-rn-lesson.mjs
 * src/lessons/rn/flatlist-tuning`): FlatList, memo and the renderer are real, the native views are React Native's
 * test mocks. Output copied verbatim; identical over three runs. FlatList renders 10 rows first (initialNumToRender);
 * the scene shows four of them and "+6 more".
 */
export const code = `import { memo, useCallback, useState } from 'react'
import { FlatList, Pressable, Text } from
  'react-native'
import { render, fireEvent, screen } from
  '@testing-library/react-native'

let renders = 0
function Row({ item }) {
  renders++
  return <Text>{item.title}</Text>
}
const MemoRow = memo(Row)
const orders = Array.from({ length: 1000 },
  (_, i) => ({ id: 'o' + i, title: 'Order ' + i }))
const keyOf = (o) => o.id

function Orders({ fixed }) {
  const [taps, setTaps] = useState(0)
  const [data, setData] = useState(orders)
  const add = () =>
    setData([{ id: 'new', title: 'New' }, ...data])
  const stable = useCallback(
    ({ item }) => <MemoRow item={item} />, [])
  return (
    <>
      <Pressable onPress={() => setTaps(taps + 1)}>
        <Text>taps {taps}</Text>
      </Pressable>
      <Pressable onPress={add}>
        <Text>add</Text>
      </Pressable>
      <FlatList
        data={data}
        renderItem={fixed ? stable
          : ({ item }) => <Row item={item} />}
        keyExtractor={fixed ? keyOf : undefined}
      />
    </>
  )
}

const count = async (label, fn) => {
  renders = 0
  await fn()
  console.log(label, renders)
}
for (const fixed of [false, true]) {
  console.log('---', fixed ? 'fixed' : 'as written')
  await count('first render:', () =>
    render(<Orders fixed={fixed} />))
  await count('one tap:', () =>
    fireEvent.press(screen.getByText('taps 0')))
  await count('add at top:', () =>
    fireEvent.press(screen.getByText('add')))
  await screen.unmount()
}`

/** One plate in the scene: a piece of parent state, a FlatList prop, or a row on screen. */
export interface Plate {
  id: string
  label: string
  /** run: rendering now · held: state or props at rest · ok: skipped, reused, the fix · lost: rendered for nothing, the cause · off: idle */
  state: 'run' | 'held' | 'ok' | 'lost' | 'off'
}

export interface Step extends BaseStep {
  parent: Plate[]
  list: Plate[]
  rows: Plate[]
}

const OUT = [
  "--- as written",
  "first render: 10",
  "one tap: 10",
  "add at top: 10",
  "--- fixed",
  "first render: 10",
  "one tap: 0",
  "add at top: 1",
]
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state']): Plate => ({ id, label, state })
const rows = (state: Plate['state'], first?: Plate) => [
  ...(first ? [first] : []),
  ...[0, 1, 2, 3].slice(0, first ? 3 : 4).map((i) => p(`r${i}`, `Order ${i}`, state)),
  p('more', '+6 more', state),
]
const orders = (state: Plate['state'] = 'held') => p('data', 'orders: 1000', state)
const newRow = p('rnew', 'New', 'run')

export const steps: Step[] = [
  {
    title: 'A row that counts',
    caption:
      'Row adds one to renders every time React calls it. That number is the cost: each render runs the function and diffs its output.',
    line: 8,
    parent: [],
    list: [],
    rows: [],
    out: [],
  },
  {
    title: 'A thousand orders',
    caption:
      'The screen holds 1000 orders in state, a tap counter, and an add button that puts a new order at the top.',
    line: 19,
    parent: [orders(), p('taps', 'taps: 0', 'held')],
    list: [],
    rows: [],
    out: [],
  },
  {
    title: 'FlatList renders a window',
    caption:
      'FlatList is virtualised: out of 1000 orders it renders the first 10 and adds more as the user scrolls. First render: 10 rows.',
    line: 50,
    parent: [orders(), p('taps', 'taps: 0', 'held')],
    list: [p('item', 'new renderItem', 'held'), p('win', 'window: 10', 'held')],
    rows: rows('run'),
    out: upTo(2),
  },
  {
    title: 'A tap re-renders every row',
    caption:
      'The tap changes only the counter. But renderItem is a new arrow on every render, so FlatList calls it again for all 10 rows, and Row has no memo to stop it.',
    line: 52,
    parent: [orders(), p('taps', 'taps: 1', 'run')],
    list: [p('item', 'new renderItem', 'lost'), p('win', 'window: 10', 'held')],
    rows: rows('lost'),
    out: upTo(3),
  },
  {
    title: 'Adding at the top: all again',
    caption:
      'A new order at the top re-renders all 10 rows again. Nine of them show exactly what they showed before.',
    line: 54,
    parent: [p('data', 'orders: 1001', 'run'), p('taps', 'taps: 1', 'held')],
    list: [p('item', 'new renderItem', 'lost'), p('win', 'window: 10', 'held')],
    rows: rows('lost', newRow),
    out: upTo(4),
  },
  {
    title: 'Three fixes',
    caption:
      'memo lets a row skip when its props are the same. useCallback keeps renderItem the same function. keyOf gives each row its order id, so rows keep their identity when the list shifts.',
    line: 22,
    parent: [orders(), p('taps', 'taps: 0', 'held')],
    list: [p('memo', 'memo(Row)', 'ok'), p('item', 'same renderItem', 'ok'), p('key', 'key: order id', 'ok')],
    rows: [],
    out: upTo(5),
  },
  {
    title: 'Same first render',
    caption: 'The first render still draws 10 rows. The fixes don’t make the list cheaper to show, only cheaper to update.',
    line: 50,
    parent: [orders(), p('taps', 'taps: 0', 'held')],
    list: [p('memo', 'memo(Row)', 'ok'), p('item', 'same renderItem', 'ok'), p('key', 'key: order id', 'ok')],
    rows: rows('run'),
    out: upTo(6),
  },
  {
    title: 'A tap re-renders nothing',
    caption:
      'The counter changes, FlatList’s props don’t, so it doesn’t render its rows at all. Zero rows rendered for a tap that has nothing to do with them.',
    line: 52,
    parent: [orders(), p('taps', 'taps: 1', 'run')],
    list: [p('memo', 'memo(Row)', 'ok'), p('item', 'same renderItem', 'ok'), p('key', 'key: order id', 'ok')],
    rows: rows('ok'),
    out: upTo(7),
  },
  {
    title: 'Adding renders one row',
    caption:
      'Only the new order renders. Every other row has the same key and the same item, so memo skips it even though it moved down one place.',
    line: 54,
    parent: [p('data', 'orders: 1001', 'run'), p('taps', 'taps: 1', 'held')],
    list: [p('memo', 'memo(Row)', 'ok'), p('item', 'same renderItem', 'ok'), p('key', 'key: order id', 'ok')],
    rows: rows('ok', newRow),
    out: upTo(8),
  },
  {
    title: 'Count before you optimise',
    caption:
      'Ten rows re-rendering is cheap on a fast phone and visible on a slow one with heavy rows. Count renders, as here, or use the React DevTools profiler, before adding memo everywhere.',
    line: 36,
    parent: [orders(), p('taps', 'taps: 1', 'held')],
    list: [p('memo', 'memo(Row)', 'ok'), p('item', 'same renderItem', 'ok'), p('key', 'key: order id', 'ok')],
    rows: rows('ok', p('rnew', 'New', 'ok')),
    out: upTo(8),
  },
]
