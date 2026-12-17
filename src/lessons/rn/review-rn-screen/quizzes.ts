/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-rn.mjs (React Native 0.89 under Jest), three
 * times with identical output; answers are the printed lines, joined with " · ".
 */
export const quizzes = [
  {
    code: `// Fix proposed: "Wrap Row in memo." renderItem
// stays inline.
import { memo, useState } from 'react'
import { FlatList, Pressable, Text }
  from 'react-native'
import { render, fireEvent, screen } from
  '@testing-library/react-native'

let rows = 0
const ORDERS = Array.from({ length: 50 },
  (_, i) => ({ id: 'o' + i }))
const Row = memo(function Row({ order }) {
  rows++
  return <Text>{order.id}</Text>
})
function Orders() {
  const [sort, setSort] = useState('new')
  return (
    <>
      <Pressable onPress={() => setSort('old')}>
        <Text>sort: {sort}</Text>
      </Pressable>
      <FlatList data={ORDERS} renderItem={
        ({ item }) => <Row order={item} />} />
    </>
  )
}

await render(<Orders />)
rows = 0
await fireEvent.press(screen.getByText('sort: new'))
console.log('rows rendered by a sort tap:', rows)`,
    answer: "rows rendered by a sort tap: 0",
  },
  {
    code: `// Fix proposed: "Polling now stops when the app
// goes to the background."
import { useEffect, useState } from 'react'
import { AppState, Text } from 'react-native'
import { render, act } from
  '@testing-library/react-native'

let requests = 0
function Orders() {
  const [app, setApp] = useState('active')
  useEffect(() => {
    const sub = AppState.addEventListener('change',
      setApp)
    return () => sub.remove()
  }, [])
  useEffect(() => {
    if (app !== 'active') return
    const id = setInterval(() => requests++, 1000)
    return () => clearInterval(id)
  }, [app])
  return <Text>orders</Text>
}

jest.useFakeTimers()
await render(<Orders />)
// Details pushed on top: Orders stays mounted,
// and the app is in the foreground all along.
await act(() => jest.advanceTimersByTime(60000))
console.log('requests, 60 s covered:', requests)`,
    answer: "requests, 60 s covered: 60",
  },
  {
    code: `// Fix proposed: "The effect now removes the
// AppState subscription too."
import { useEffect } from 'react'
import { AppState, Text } from 'react-native'
import { render, act, screen } from
  '@testing-library/react-native'

// The OS's AppState events, modelled.
const live = new Set()
AppState.addEventListener.mockImplementation(
  (_, fn) => {
    live.add(fn)
    return { remove: () => live.delete(fn) }
  })

let requests = 0
function Orders() {
  useEffect(() => {
    const sub = AppState.addEventListener('change',
      (s) => { if (s === 'active') requests++ })
    return () => sub.remove()
  }, [])
  return <Text>orders</Text>
}

// Three visits; the last one stays open.
await render(<Orders />)
await screen.unmount()
await render(<Orders />)
await screen.unmount()
await render(<Orders />)
await act(() => live.forEach((f) => f('active')))
console.log('requests on one return:', requests)`,
    answer: "requests on one return: 1",
  },
]
