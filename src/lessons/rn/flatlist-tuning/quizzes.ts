/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-rn.mjs (React Native 0.89 under Jest), three
 * times with identical output; answers are the printed lines, joined with " · ".
 */
export const quizzes = [
  {
    code: `// PR: "Rows are wrapped in memo and renderItem is
// stable, so a tap no longer re-renders the list."
import { memo, useCallback, useState } from 'react'
import { FlatList, Pressable, Text } from
  'react-native'
import { render, fireEvent, screen } from
  '@testing-library/react-native'

let renders = 0
const Row = memo(function Row({ item, onOpen }) {
  renders++
  return <Text onPress={onOpen}>{item.title}</Text>
})
const orders = Array.from({ length: 1000 },
  (_, i) => ({ id: 'o' + i, title: 'Order ' + i }))

function Orders() {
  const [taps, setTaps] = useState(0)
  const renderItem = useCallback(({ item }) => (
    <Row item={item}
      onOpen={() => console.log(item.id)} />
  ), [])
  return (
    <>
      <Pressable onPress={() => setTaps(taps + 1)}>
        <Text>taps {taps}</Text>
      </Pressable>
      <FlatList
        data={orders}
        renderItem={renderItem}
        keyExtractor={(o) => o.id}
      />
    </>
  )
}
await render(<Orders />)
renders = 0
await fireEvent.press(screen.getByText('taps 0'))
console.log('one tap:', renders)`,
    answer: "one tap: 10",
  },
  {
    code: `import { memo, useCallback, useState } from 'react'
import { FlatList, Text } from 'react-native'
import { render, fireEvent, screen } from
  '@testing-library/react-native'

const Row = memo(function Row(p) {
  const mark = p.picked ? '✓ ' : ''
  return (
    <Text onPress={p.pick}>
      {mark + p.item.title}
    </Text>
  )
})
const orders = [{ id: 'a', title: 'Tea' },
  { id: 'b', title: 'Cake' }]

function Orders() {
  const [picked, setPicked] = useState(null)
  const renderItem = useCallback(({ item }) => (
    <Row item={item} picked={item.id === picked}
      pick={() => setPicked(item.id)} />
  ), [picked])
  return (
    <FlatList data={orders} renderItem={renderItem}
      keyExtractor={(o) => o.id} />
  )
}
await render(<Orders />)
await fireEvent.press(screen.getByText('Cake'))
const tick = screen.queryByText('✓ Cake')
console.log(tick ? 'ticked' : 'not ticked')`,
    answer: "ticked",
  },
  {
    code: `import { memo, useCallback, useState } from 'react'
import { FlatList, Pressable, Text } from
  'react-native'
import { render, fireEvent, screen } from
  '@testing-library/react-native'

let renders = 0
const Row = memo(function Row({ item }) {
  renders++
  return <Text>{item.title}</Text>
})
const orders = Array.from({ length: 1000 },
  (_, i) => ({ sku: 'o' + i, title: 'Order ' + i }))

function Orders() {
  const [data, setData] = useState(orders)
  const renderItem = useCallback(
    ({ item }) => <Row item={item} />, [])
  const add = () =>
    setData([{ sku: 'new', title: 'New' }, ...data])
  return (
    <>
      <Pressable onPress={add}>
        <Text>add</Text>
      </Pressable>
      <FlatList
        data={data}
        renderItem={renderItem}
      />
    </>
  )
}
await render(<Orders />)
renders = 0
await fireEvent.press(screen.getByText('add'))
console.log('add at top:', renders)`,
    answer: "add at top: 10",
  },
]
