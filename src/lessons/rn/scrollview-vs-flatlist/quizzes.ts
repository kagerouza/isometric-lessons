/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-rn.mjs (React Native 0.89 under Jest), three
 * times with identical output; answers are the printed lines, joined with " · ".
 */
export const quizzes = [
  {
    code: `// PR: "Put the list in a ScrollView so the
// header scrolls away with it."
import { FlatList, ScrollView, Text } from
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
await render(
  <ScrollView>
    <Text>Header</Text>
    <FlatList testID="list" data={rows}
      renderItem={({ item }) => <Row n={item} />}
      getItemLayout={(_, i) =>
        ({ length: 50, offset: 50 * i, index: i })}
    />
  </ScrollView>)

// native: the outer ScrollView lets the list be
// as tall as its content, 300 × 50
const list = screen.getByTestId('list')
const box = { x: 0, y: 0, width: 400,
  height: 15000 }
await fireEvent(list, 'contentSizeChange',
  400, 15000)
await fireEvent(list, 'layout',
  { nativeEvent: { layout: box } })
for (let last = -1; last !== renders;) {
  last = renders
  await act(async () => jest.runAllTimers())
}
console.log('rows rendered:', renders)`,
    answer: "rows rendered: 300",
  },
  {
    code: `import { useState } from 'react'
import { FlatList, Text } from 'react-native'
import { render, fireEvent, screen, act } from
  '@testing-library/react-native'

jest.useFakeTimers()
function Row({ n }) {
  const [on, setOn] = useState(false)
  return (
    <Text onPress={() => setOn(true)}>
      {(on ? '✓ ' : '') + 'row ' + n}
    </Text>
  )
}
await render(<FlatList testID="list"
  data={[...Array(30).keys()]}
  renderItem={({ item }) => <Row n={item} />}
  getItemLayout={(_, i) =>
    ({ length: 200, offset: 200 * i, index: i })}
  initialNumToRender={2} windowSize={3} />)

// native: the list is 800 tall, rows are 200
const list = screen.getByTestId('list')
const view = { width: 400, height: 800 }
const full = { width: 400, height: 6000 }
const scrollTo = async (y) => {
  await fireEvent.scroll(list, { nativeEvent: {
    contentOffset: { x: 0, y },
    layoutMeasurement: view, contentSize: full } })
  for (let i = 0; i < 5; i++)
    await act(async () => jest.runAllTimers())
}
await fireEvent(list, 'layout', { nativeEvent:
  { layout: { x: 0, y: 0, ...view } } })
await fireEvent(list, 'contentSizeChange',
  400, 6000)
await scrollTo(0)
const row5 = () =>
  screen.getByText(/row 5$/).props.children
await fireEvent.press(screen.getByText('row 5'))
console.log(row5())
await scrollTo(4000)
const n = screen.queryAllByText(/row 5$/).length
console.log('row 5 mounted:', n)
await scrollTo(0)
console.log(row5())`,
    answer: "✓ row 5 · row 5 mounted: 0 · row 5",
  },
  {
    code: `import { FlatList, Text } from 'react-native'
import { render, fireEvent, screen, act } from
  '@testing-library/react-native'

jest.useFakeTimers()
const page1 = [...Array(20).keys()]
let loads = 0
await render(<FlatList testID="list" data={page1}
  renderItem={({ item }) => <Text>row {item}</Text>}
  getItemLayout={(_, i) =>
    ({ length: 50, offset: 50 * i, index: i })}
  onEndReachedThreshold={0.5}
  onEndReached={() => loads++} />)

// native: the list is 800 tall, 20 rows are 1000.
// Nobody has scrolled.
const list = screen.getByTestId('list')
await fireEvent(list, 'layout', { nativeEvent: {
  layout: { x: 0, y: 0, width: 400, height: 800 },
} })
await fireEvent(list, 'contentSizeChange',
  400, 1000)
for (let i = 0; i < 5; i++)
  await act(async () => jest.runAllTimers())
console.log('next page loads:', loads)`,
    answer: "next page loads: 1",
  },
]
