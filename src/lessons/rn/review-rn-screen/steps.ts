import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with React Native 0.89's real JavaScript under Jest (`node scripts/check-rn-lesson.mjs src/lessons/rn/review-rn-screen`).
 * FlatList, Pressable, the effects and the renderer are real; AsyncStorage (a plain object standing in for its file)
 * and the OS's AppState events are modelled, and the stack is modelled by leaving Orders mounted. Output identical over
 * three runs.
 */
export const code = `import { useEffect, useState } from 'react'
import { AppState, FlatList, Pressable, Text }
  from 'react-native'
import { render, act, fireEvent, screen } from
  '@testing-library/react-native'

// An orders screen, as an AI wrote it.
function Orders({ token }) {
  const [sort, setSort] = useState('new')
  useEffect(() => {
    AsyncStorage.setItem('token', token)
    AppState.addEventListener('change', (s) => {
      if (s === 'active') refresh()
    })
    const id = setInterval(refresh, 1000)
    return () => clearInterval(id)
  }, [token])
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
function Row({ order }) {
  rows++
  return <Text>{order.id}</Text>
}

// The evidence: counters, AsyncStorage as a plain
// file, and the OS's AppState events (modelled).
let rows = 0, requests = 0
const refresh = () => requests++
const ORDERS = Array.from({ length: 50 },
  (_, i) => ({ id: 'o' + i }))
const disk = {}
const AsyncStorage = {
  async setItem(k, v) { disk[k] = v } }
const live = new Set()
AppState.addEventListener.mockImplementation(
  (_, fn) => {
    live.add(fn)
    return { remove: () => live.delete(fn) }
  })

jest.useFakeTimers()
await render(<Orders token="tok_ana_7f3" />)
rows = 0
await fireEvent.press(screen.getByText('sort: new'))
console.log('rows rendered by a sort tap:', rows)
// Details pushed on top: Orders stays mounted.
requests = 0
await act(() => jest.advanceTimersByTime(60000))
console.log('requests, 60 s covered:', requests)
// Two more visits, then back from another app.
await screen.unmount()
await render(<Orders token="tok_ana_7f3" />)
await screen.unmount()
await render(<Orders token="tok_ana_7f3" />)
requests = 0
await act(() => live.forEach((f) => f('active')))
console.log('requests on one return:', requests)
console.log('on disk:', JSON.stringify(disk))`

/** One plate in the scene. */
export interface Plate {
  id: string
  label: string
  /** run: under review now · held: not reviewed yet · ok: the fix · lost: a problem, with its evidence · off: idle */
  state: 'run' | 'held' | 'ok' | 'lost' | 'off'
}

export interface Step extends BaseStep {
  left: Plate[]
  mid: Plate[]
  right: Plate[]
}

const OUT = [
  "rows rendered by a sort tap: 10",
  "requests, 60 s covered: 60",
  "requests on one return: 3",
  "on disk: {\"token\":\"tok_ana_7f3\"}",
]
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state']): Plate => ({ id, label, state })

type S = Plate['state']
const screen = (rows: S, poll: S, sub: S, store: S) => [
  p('rows', 'renderItem', rows),
  p('poll', 'setInterval', poll),
  p('sub', 'AppState sub', sub),
  p('store', 'AsyncStorage', store),
]
const rowsEv = (s: S) => p('e-rows', 'rows: 10', s)
const pollEv = (s: S) => p('e-poll', 'requests: 60', s)
const subEv = (s: S) => p('e-sub', 'on return: 3', s)
const storeEv = (s: S) => p('e-store', 'token on disk', s)
const fixRows = p('f-rows', 'memo(Row)', 'ok')
const fixPoll = p('f-poll', 'useFocusEffect', 'ok')
const fixSub = p('f-sub', 'sub.remove()', 'ok')
const fixStore = p('f-store', 'Keychain', 'ok')

export const steps: Step[] = [
  {
    title: 'A screen that works',
    caption:
      'An AI wrote this orders screen. It compiles, the list shows, sorting works and the data refreshes. Nothing looks wrong on a simulator. Run it and count instead.',
    line: 7,
    left: screen('held', 'held', 'held', 'held'),
    mid: [],
    right: [],
    out: [],
  },
  {
    title: 'One tap, ten rows',
    caption:
      'Tapping sort only changes the label, but the screen re-renders, renderItem is a new arrow, and Row has no memo: all 10 visible rows render again, on the JS thread that handles taps.',
    line: 53,
    left: screen('lost', 'held', 'held', 'held'),
    mid: [rowsEv('lost')],
    right: [],
    out: upTo(1),
  },
  {
    title: 'Fix: let rows skip',
    caption:
      'memo on Row lets each row skip when its order is the same object. A renderItem made once with useCallback also saves FlatList re-rendering its cells.',
    line: 28,
    left: screen('ok', 'held', 'held', 'held'),
    mid: [rowsEv('off')],
    right: [fixRows],
    out: upTo(1),
  },
  {
    title: 'Polling under Details',
    caption:
      'The user opens an order. Details is pushed on top and Orders stays mounted, so its interval keeps going: 60 requests in a minute for a list nobody can see.',
    line: 57,
    left: screen('ok', 'lost', 'held', 'held'),
    mid: [rowsEv('off'), pollEv('lost')],
    right: [fixRows],
    out: upTo(2),
  },
  {
    title: 'Fix: poll only while focused',
    caption:
      'Start the interval when the screen gains focus and clear it when it loses focus: useFocusEffect in React Navigation. Mounted is not the same as visible.',
    line: 15,
    left: screen('ok', 'ok', 'held', 'held'),
    mid: [rowsEv('off'), pollEv('off')],
    right: [fixRows, fixPoll],
    out: upTo(2),
  },
  {
    title: 'Three requests for one return',
    caption:
      'The AppState subscription is never removed. After three visits, three listeners are alive, two from screens that are gone, and one return to the app sends three requests.',
    line: 65,
    left: screen('ok', 'ok', 'lost', 'held'),
    mid: [rowsEv('off'), pollEv('off'), subEv('lost')],
    right: [fixRows, fixPoll],
    out: upTo(3),
  },
  {
    title: 'Fix: remove the subscription',
    caption:
      'Keep what addEventListener returns and call remove() in the cleanup, next to clearInterval. Each screen then has one listener while it lives, and none after.',
    line: 12,
    left: screen('ok', 'ok', 'ok', 'held'),
    mid: [rowsEv('off'), pollEv('off'), subEv('off')],
    right: [fixRows, fixPoll, fixSub],
    out: upTo(3),
  },
  {
    title: 'The token in a plain file',
    caption:
      'The session token went into AsyncStorage, which is an unencrypted file in the app’s folder. Anyone with a backup of the phone can read it.',
    line: 66,
    left: screen('ok', 'ok', 'ok', 'lost'),
    mid: [rowsEv('off'), pollEv('off'), subEv('off'), storeEv('lost')],
    right: [fixRows, fixPoll, fixSub],
    out: upTo(4),
  },
  {
    title: 'Fix: the Keychain',
    caption:
      'Tokens go in the Keychain or Keystore, through expo-secure-store or react-native-keychain, where the OS encrypts them. AsyncStorage stays for settings and cached data.',
    line: 11,
    left: screen('ok', 'ok', 'ok', 'ok'),
    mid: [rowsEv('off'), pollEv('off'), subEv('off'), storeEv('off')],
    right: [fixRows, fixPoll, fixSub, fixStore],
    out: upTo(4),
  },
  {
    title: 'Every finding has a number',
    caption:
      'Four problems, none visible by looking at the app, each found by counting: renders, requests, listeners and what is on disk. Ask for the counts in review, and count again after the fix.',
    line: 49,
    left: screen('ok', 'ok', 'ok', 'ok'),
    mid: [rowsEv('off'), pollEv('off'), subEv('off'), storeEv('off')],
    right: [fixRows, fixPoll, fixSub, fixStore],
    out: upTo(4),
  },
]
