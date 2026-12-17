/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-rn.mjs (React Native 0.89 under Jest), three
 * times with identical output; answers are the printed lines, joined with " · ".
 */
export const quizzes = [
  {
    code: `// PR: "Orders polls every 5 s. The effect returns
// clearInterval, so there is no leak."
import { useEffect, useState } from 'react'
import { Text } from 'react-native'
import { render, act } from
  '@testing-library/react-native'

// A modelled stack: push keeps Orders mounted.
let nav
function Stack({ screens }) {
  const [depth, setDepth] = useState(1)
  nav = {
    push: () => setDepth(2),
    pop: () => setDepth(1),
  }
  return screens.slice(0, depth).map((Screen, i) =>
    <Screen key={i} focused={i === depth - 1} />)
}

let polls = 0
function Orders() {
  useEffect(() => {
    const id = setInterval(() => polls++, 5000)
    return () => clearInterval(id)
  }, [])
  return <Text>orders</Text>
}
const Details = () => <Text>details</Text>

jest.useFakeTimers()
await render(<Stack screens={[Orders, Details]} />)
await act(() => nav.push())
await act(() => jest.advanceTimersByTime(60000))
console.log('polls under details, 60 s:', polls)`,
    answer: "polls under details, 60 s: 12",
  },
  {
    code: `import { useEffect, useState } from 'react'
import { Text } from 'react-native'
import { render, act } from
  '@testing-library/react-native'

// A modelled stack: pop unmounts the top screen.
let nav
function Stack({ screens }) {
  const [depth, setDepth] = useState(1)
  nav = {
    push: () => setDepth(2),
    pop: () => setDepth(1),
  }
  return screens.slice(0, depth).map((Screen, i) =>
    <Screen key={i} focused={i === depth - 1} />)
}

let ticks = 0
const Orders = () => <Text>orders</Text>
function Details() {
  useEffect(() => {
    const id = setInterval(() => ticks++, 1000)
    return () => {
      clearInterval(id)
      console.log('details cleanup')
    }
  }, [])
  return <Text>details</Text>
}

jest.useFakeTimers()
await render(<Stack screens={[Orders, Details]} />)
await act(() => nav.push())
await act(() => nav.pop())
ticks = 0
await act(() => jest.advanceTimersByTime(10000))
console.log('ticks after pop:', ticks)`,
    answer: "details cleanup · ticks after pop: 0",
  },
  {
    code: `import { useEffect, useState } from 'react'
import { Text } from 'react-native'
import { render, act } from
  '@testing-library/react-native'

// A modelled stack: push keeps Orders mounted.
let nav
function Stack({ screens }) {
  const [depth, setDepth] = useState(1)
  nav = {
    push: () => setDepth(2),
    pop: () => setDepth(1),
  }
  return screens.slice(0, depth).map((Screen, i) =>
    <Screen key={i} focused={i === depth - 1} />)
}

let fetches = 0
function Orders({ focused }) {
  // Like useFocusEffect: runs on each focus.
  useEffect(() => {
    if (focused) fetches++
  }, [focused])
  return <Text>orders</Text>
}
const Details = () => <Text>details</Text>

await render(<Stack screens={[Orders, Details]} />)
await act(() => nav.push())
await act(() => nav.pop())
await act(() => nav.push())
await act(() => nav.pop())
console.log('fetches:', fetches)`,
    answer: "fetches: 3",
  },
]
