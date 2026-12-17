import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with React Native 0.89's real JavaScript under Jest (`node scripts/check-rn-lesson.mjs
 * src/lessons/rn/scrollview-vs-flatlist`): ScrollView, FlatList, VirtualizedList and the renderer are real, the native
 * views are React Native's test mocks. Native would send the layout and scroll events; the sample sends them with
 * fireEvent and drains FlatList's batching timers with Jest's fake timers. Output copied verbatim; identical over
 * three runs. windowSize is 5 (default 21) to keep the numbers small; the shape is the same with the default.
 */
export const code = `import { FlatList, ScrollView, Text } from
  'react-native'
import { render, fireEvent, screen, act } from
  '@testing-library/react-native'

jest.useFakeTimers()
let renders = 0
function Row({ n }) {
  renders++
  return <Text>row {n}</Text>
}
const rows = [...Array(300).keys()]

await render(<ScrollView>
  {rows.map((n) => <Row key={n} n={n} />)}
</ScrollView>)
console.log('ScrollView rendered', renders)
await screen.unmount()

renders = 0
let ends = 0
await render(<FlatList testID="list" data={rows}
  renderItem={({ item }) => <Row n={item} />}
  getItemLayout={(_, i) =>
    ({ length: 50, offset: 50 * i, index: i })}
  windowSize={5} onEndReached={() => ends++} />)
console.log('FlatList first render', renders)

// Native measures the list and scrolls it: here
// the test sends those events. Rows are 50 tall.
const list = screen.getByTestId('list')
const size = { width: 400, height: 800 }
const layout = { x: 0, y: 0, ...size }
await fireEvent(list, 'layout',
  { nativeEvent: { layout } })
await fireEvent(list, 'contentSizeChange',
  400, 15000)
const scroll = (y) => fireEvent.scroll(list, {
  nativeEvent: { contentOffset: { x: 0, y },
    layoutMeasurement: size,
    contentSize: { width: 400, height: 15000 } },
})
// [0,1,2,7,8] -> "0-2, 7-8"
const spans = (n) => n.reduce((s, x, i) =>
  n[i - 1] === x - 1 ? s
    : s + (i ? n[i - 1] + ', ' : '') + x + '-', '')
  + n.at(-1)
const settle = async () => {
  for (let last = -1; last !== renders;) {
    last = renders
    await act(async () => jest.runAllTimers())
  }
  const n = screen.queryAllByText(/^row /)
    .map((t) => t.props.children[1])
  return n.length + ' rows (' + spans(n) +
    '), renders ' + renders
}
console.log('measured:', await settle())
await scroll(7500)
console.log('at row 150:', await settle())
await scroll(14200)
console.log('at the end:', await settle())
console.log('onEndReached:', ends)`

/** One plate in the scene: a number in JS, a list prop, or a span of mounted rows. */
export interface Plate {
  id: string
  label: string
  /** run: rendering now · held: data or props at rest · ok: kept or reused · lost: rendered for nothing · off: unmounted */
  state: 'run' | 'held' | 'ok' | 'lost' | 'off'
}

export interface Step extends BaseStep {
  /** The list component on the middle pad. */
  kind: 'ScrollView' | 'FlatList'
  js: Plate[]
  list: Plate[]
  rows: Plate[]
}

const OUT = [
  "ScrollView rendered 300",
  "FlatList first render 10",
  "measured: 48 rows (0-47), renders 48",
  "at row 150: 91 rows (0-9, 117-197), renders 133",
  "at the end: 59 rows (0-9, 251-299), renders 186",
  "onEndReached: 1",
]
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state']): Plate => ({ id, label, state })
const data = p('data', 'rows: 300', 'held')
const renders = (n: number, state: Plate['state'] = 'run') => p('renders', `renders: ${n}`, state)
const props = (state: Plate['state'] = 'held') => [
  p('init', 'initial: 10', state),
  p('win', 'windowSize: 5', state),
  p('layout', 'getItemLayout', state),
]
const head = (state: Plate['state']) => p('r-head', 'rows 0-9', state)

export const steps: Step[] = [
  {
    title: 'A row that counts',
    caption:
      'Row adds one to renders each time React calls it. Every render is JavaScript work on the JS thread, plus a native view to create.',
    line: 9,
    kind: 'ScrollView',
    js: [renders(0, 'held')],
    list: [],
    rows: [],
    out: [],
  },
  {
    title: 'ScrollView renders all of it',
    caption:
      'ScrollView takes its children as they are: 300 Row elements, so 300 renders and 300 views before anything shows. A phone screen holds about 16 of them.',
    line: 15,
    kind: 'ScrollView',
    js: [data, renders(300, 'lost')],
    list: [p('children', '300 children', 'run')],
    rows: [p('r-seen', 'rows 0-15', 'run'), p('r-hidden', 'rows 16-299', 'lost')],
    out: upTo(1),
  },
  {
    title: 'FlatList renders 10 first',
    caption:
      'FlatList gets the data, not the elements, and calls renderItem only for rows it decides to show. The first render is initialNumToRender: 10 rows.',
    line: 22,
    kind: 'FlatList',
    js: [data, renders(10)],
    list: props(),
    rows: [p('r-head', 'rows 0-9', 'run')],
    out: upTo(2),
  },
  {
    title: 'Measured: three screens',
    caption:
      'Once native reports the list is 800 tall, FlatList fills a window of 5 screens: 2 above, the visible one, 2 below. At the top there is nothing above, so 3 screens: rows 0-47.',
    line: 58,
    kind: 'FlatList',
    js: [data, renders(48)],
    list: props(),
    rows: [head('held'), p('r-a', 'rows 10-47', 'run')],
    out: upTo(3),
  },
  {
    title: 'Scrolled to row 150',
    caption:
      'The window moves: rows 117-197 render, rows 10-116 unmount. Rows 0-9 stay mounted so scrolling back to the top is instant. 91 rows mounted out of 300.',
    line: 60,
    kind: 'FlatList',
    js: [data, renders(133)],
    list: props(),
    rows: [head('ok'), p('r-a', 'rows 10-116', 'off'), p('r-b', 'rows 117-197', 'run')],
    out: upTo(4),
  },
  {
    title: 'At the end',
    caption:
      'Near the bottom the window is 2 screens above plus the last screen: rows 251-299. Everything in between was unmounted, so memory stays flat however long the list is.',
    line: 62,
    kind: 'FlatList',
    js: [data, renders(186)],
    list: props(),
    rows: [head('ok'), p('r-a', 'rows 10-250', 'off'), p('r-c', 'rows 251-299', 'run')],
    out: upTo(5),
  },
  {
    title: 'onEndReached fires once',
    caption:
      'At the bottom FlatList calls onEndReached, once for this length of data. With no onEndReachedThreshold it waits until 2 px from the end; 0.5 starts the next page half a screen early.',
    line: 63,
    kind: 'FlatList',
    js: [data, p('ends', 'ends: 1', 'run')],
    list: [...props(), p('end', 'onEndReached', 'run')],
    rows: [head('ok'), p('r-a', 'rows 10-250', 'off'), p('r-c', 'rows 251-299', 'held')],
    out: upTo(6),
  },
  {
    title: 'The trade',
    caption:
      'FlatList rendered 186 rows over the whole scroll, spread out in small batches; ScrollView did 300 before the first frame. Unmounted rows lose their state, and blank areas can flash on a fast fling.',
    line: 26,
    kind: 'FlatList',
    js: [data, renders(186, 'held')],
    list: [...props('ok'), p('end', 'onEndReached', 'held')],
    rows: [head('ok'), p('r-a', 'rows 10-250', 'off'), p('r-c', 'rows 251-299', 'ok')],
    out: upTo(6),
  },
]
