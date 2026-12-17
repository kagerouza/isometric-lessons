import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with `node scripts/check-rn-lesson.mjs src/lessons/rn/rerenders-and-commits`. Components, memo and the renderer
 * are React Native 0.89's real JavaScript; the native views are its test mocks, and "native changes" compares every host
 * view's type, props and text in toJSON() before and after the tap. Output copied verbatim; identical over three runs.
 */
export const code = `import { memo, useState } from 'react'
import { Pressable, Text, View } from 'react-native'
import { render, fireEvent, screen } from
  '@testing-library/react-native'

let rendered = []
const Title = () => {
  rendered.push('Title')
  return <Text>Orders</Text>
}
const Total = ({ n }) => {
  rendered.push('Total')
  return <Text>{n} items</Text>
}
const Card = memo(({ style }) => {
  rendered.push('Card')
  return <View style={style} />
})
const MemoTitle = memo(Title)
const card = { padding: 8 } // made once

function Screen({ fixed }) {
  const [n, setN] = useState(1)
  return (
    <View>
      <Pressable onPress={() => setN(n + 1)}>
        <Text>add</Text>
      </Pressable>
      {fixed ? <MemoTitle /> : <Title />}
      <Total n={n} />
      <Card style={fixed ? card : { padding: 8 }} />
    </View>
  )
}
// Each native view as text: type, props, text.
const views = (node) => {
  if (typeof node === 'string') return [node]
  const kids = node.children ?? []
  const me = node.type + JSON.stringify(node.props)
  return [me, ...kids.flatMap(views)]
}

for (const fixed of [false, true]) {
  await render(<Screen fixed={fixed} />)
  const before = views(screen.toJSON())
  rendered = []
  await fireEvent.press(screen.getByText('add'))
  const after = views(screen.toJSON())
  const changed = after.filter(
    (v, i) => v !== before[i],
  )
  console.log(fixed ? 'fixed:' : 'as written:')
  console.log('  rendered:', rendered.join(', '))
  console.log('  native changes:', changed.length)
  await screen.unmount()
}`

/** One plate in the scene. */
export interface Plate {
  id: string
  label: string
  /** run: running now, in flight · held: at rest · ok: skipped, reused, done, the fix · lost: blocked, wasted, refused · off: idle */
  state: 'run' | 'held' | 'ok' | 'lost' | 'off'
}

export interface Step extends BaseStep {
  left: Plate[]
  mid: Plate[]
  right: Plate[]
}

const OUT = [
  'as written:',
  '  rendered: Title, Total, Card',
  '  native changes: 1',
  'fixed:',
  '  rendered: Total',
  '  native changes: 1',
]
const upTo = (n: number) => OUT.slice(0, n)
const p = (id: string, label: string, state: Plate['state']): Plate => ({ id, label, state })

const nativeViews = (total: Plate['state'], items = 1) => [
  p('vRoot', 'View', 'held'),
  p('vAdd', 'Text add', 'held'),
  p('vTitle', 'Text Orders', 'held'),
  p('vTotal', `Text ${items} items`, total),
  p('vCard', 'View card', 'held'),
]
const n = (value: number, state: Plate['state'] = 'held') => p('n', `n: ${value}`, state)

export const steps: Step[] = [
  {
    title: 'Components that sign in',
    caption:
      'Each component writes its name into rendered when React calls it. On screen there are five native views: the screen View, two Texts, the total and the card.',
    line: 7,
    left: [n(1)],
    mid: [],
    right: nativeViews('held'),
    out: [],
  },
  {
    title: 'A tap changes n',
    caption:
      'Pressing add sets n from 1 to 2. Screen owns n, so Screen renders again, and with it every child it returns.',
    line: 26,
    left: [n(2, 'run')],
    mid: [],
    right: nativeViews('held'),
    out: [],
  },
  {
    title: 'Three components render',
    caption:
      'Title, Total and Card all run. Only Total uses n. Title has no props at all, and Card is in memo but rendered anyway.',
    line: 53,
    left: [n(2)],
    mid: [p('title', 'Title', 'lost'), p('total', 'Total', 'run'), p('card', 'Card', 'lost')],
    right: nativeViews('held'),
    out: upTo(2),
  },
  {
    title: 'One native view changes',
    caption:
      'After rendering, React compares the new output with the old and sends only the difference to the native side: one Text now reads 2 items. The other two renders changed nothing.',
    line: 54,
    left: [n(2)],
    mid: [p('title', 'Title', 'lost'), p('total', 'Total', 'run'), p('card', 'Card', 'lost')],
    right: nativeViews('ok', 2),
    out: upTo(3),
  },
  {
    title: 'Why memo didn’t help',
    caption:
      'Card gets style={{ padding: 8 }}: a new object on every render. memo compares props with ===, sees a new object and renders. The native view ends up with the same padding.',
    line: 31,
    left: [n(2), p('style', 'new style {}', 'lost')],
    mid: [p('card', 'Card', 'lost')],
    right: nativeViews('held', 2),
    out: upTo(3),
  },
  {
    title: 'The fix',
    caption:
      'MemoTitle is Title in memo, and the card style is made once, outside the component. Nothing about the screen changes, only what React can skip.',
    line: 19,
    left: [n(1), p('style', 'card: once', 'ok')],
    mid: [p('mtitle', 'memo(Title)', 'ok'), p('card', 'memo(Card)', 'ok')],
    right: nativeViews('held'),
    out: upTo(4),
  },
  {
    title: 'One component renders',
    caption: 'The same tap now renders only Total. Title and Card have the same props as before, so memo skips them.',
    line: 53,
    left: [n(2, 'run'), p('style', 'card: once', 'ok')],
    mid: [p('title', 'Title: skipped', 'ok'), p('total', 'Total', 'run'), p('card', 'Card: skipped', 'ok')],
    right: nativeViews('held'),
    out: upTo(5),
  },
  {
    title: 'The same one native change',
    caption:
      'The screen gets exactly the same update as before: one Text. The fix saved two renders on the JS thread; the native side never saw them either way.',
    line: 54,
    left: [n(2), p('style', 'card: once', 'ok')],
    mid: [p('title', 'Title: skipped', 'ok'), p('total', 'Total', 'run'), p('card', 'Card: skipped', 'ok')],
    right: nativeViews('ok', 2),
    out: upTo(6),
  },
  {
    title: 'Renders cost JS time',
    caption:
      'A render that changes nothing on screen is pure JS-thread work: cheap for three small components, costly for a heavy screen. Count renders before you add memo.',
    line: 45,
    left: [n(2)],
    mid: [p('total', 'Total', 'held')],
    right: nativeViews('held', 2),
    out: upTo(6),
  },
]
