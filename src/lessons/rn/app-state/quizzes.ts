/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-rn.mjs (React Native 0.89 under Jest), three
 * times with identical output; answers are the printed lines, joined with " · ".
 */
export const quizzes = [
  {
    code: `// PR: "Prices now refreshes when the app comes
// back to the foreground."
import { useEffect } from 'react'
import { AppState, Text } from 'react-native'
import { render, act } from
  '@testing-library/react-native'

// The OS, played by the sample.
const live = new Set()
AppState.addEventListener.mockImplementation(
  (_, fn) => {
    live.add(fn)
    return { remove: () => live.delete(fn) }
  })
const send = (s) =>
  act(() => live.forEach((f) => f(s)))

let refreshes = 0
function Prices() {
  useEffect(() => {
    AppState.addEventListener('change', (s) => {
      if (s === 'active') refreshes++
    })
  }, [])
  return <Text>prices</Text>
}

// The user opens Prices three times, going back
// each time, then switches apps and returns.
for (let i = 0; i < 3; i++) {
  const { unmount } = await render(<Prices />)
  await unmount()
}
await send('background')
await send('active')
console.log('refreshes:', refreshes)`,
    answer: "refreshes: 3",
  },
  {
    code: `import { useEffect, useRef } from 'react'
import { AppState, Text } from 'react-native'
import { render, act } from
  '@testing-library/react-native'

// The OS, played by the sample.
const live = new Set()
AppState.addEventListener.mockImplementation(
  (_, fn) => {
    live.add(fn)
    return { remove: () => live.delete(fn) }
  })
const send = (s) =>
  act(() => live.forEach((f) => f(s)))

let refreshes = 0
function Prices() {
  const prev = useRef('active')
  useEffect(() => {
    const sub = AppState.addEventListener('change',
      (next) => {
        if (prev.current === 'background' &&
          next === 'active') refreshes++
        prev.current = next
      })
    return () => sub.remove()
  }, [])
  return <Text>prices</Text>
}

await render(<Prices />)
// iOS: pull down Control Center, close it, then
// switch to another app and come back.
await send('inactive')
await send('active')
await send('inactive')
await send('background')
await send('active')
console.log('refreshes:', refreshes)`,
    answer: "refreshes: 1",
  },
  {
    code: `import { useEffect } from 'react'
import { AppState, Text } from 'react-native'
import { render, act } from
  '@testing-library/react-native'

// The OS, played by the sample.
const live = new Set()
AppState.addEventListener.mockImplementation(
  (_, fn) => {
    live.add(fn)
    return { remove: () => live.delete(fn) }
  })
const send = (s) =>
  act(() => live.forEach((f) => f(s)))

let loadedAt
const load = () => {
  loadedAt = Date.now()
  console.log('load')
}
function Prices() {
  useEffect(() => {
    load()
    const sub = AppState.addEventListener('change',
      (state) => {
        const age = Date.now() - loadedAt
        if (state === 'active' && age > 30e3) load()
      })
    return () => sub.remove()
  }, [])
  return <Text>prices</Text>
}

jest.useFakeTimers()
await render(<Prices />)
for (const seconds of [20, 50]) {
  await send('background')
  jest.setSystemTime(Date.now() + seconds * 1000)
  await send('active')
  console.log('back after', seconds, 's')
}`,
    answer: "load · back after 20 s · load · back after 50 s",
  },
]
