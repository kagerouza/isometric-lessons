import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with `node scripts/check-rn-lesson.mjs src/lessons/rn/views-are-native`. StyleSheet, Text, View and the renderer
 * are React Native 0.89's real JavaScript; the native views are its test mocks, so the output shows the props each view
 * receives, not pixels. Yoga (layout) and text inheritance run in native code, which Jest doesn't have. Output copied
 * verbatim; identical over three runs.
 */
export const code = `import { StyleSheet, Text, View } from
  'react-native'
import { render, screen } from
  '@testing-library/react-native'

const s = StyleSheet.create({
  card: { padding: 8, color: 'red' },
  wide: { padding: 16 },
})
// A style array merges left to right: later wins.
console.log(StyleSheet.flatten([s.card, s.wide]))

await render(
  <View testID="card" style={s.card}>
    <Text testID="label">Total</Text>
    <Text testID="price" style={{ color: 'green' }}>
      12 <Text testID="cur">AZN</Text>
    </Text>
  </View>,
)
// What each native view is given, as props.
const style = (id) =>
  screen.getByTestId(id).props.style ?? 'no style'
for (const id of ['card', 'label', 'price', 'cur'])
  console.log(id.padEnd(5), style(id))

// No DOM: the tree is native view types.
const tree = screen.toJSON()
console.log(tree.type, '>',
  tree.children.map((c) => c.type).join(', '))`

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
  "{ padding: 16, color: 'red' }",
  "card  { padding: 8, color: 'red' }",
  'label no style',
  "price { color: 'green' }",
  'cur   no style',
  'View > Text, Text',
]
const upTo = (n: number) => OUT.slice(0, n)
const p = (id: string, label: string, state: Plate['state']): Plate => ({ id, label, state })

const sheet = [p('card', 'card: 8, red', 'held'), p('wide', 'wide: 16', 'held')]
const jsx = [p('jv', '<View card>', 'held'), p('jl', '<Text label>', 'held'), p('jp', '<Text price>', 'held')]
const view = (label: string, state: Plate['state']) => p('v', label, state)
const views = (v: Plate, l: Plate, pr: Plate, c: Plate) => [v, l, pr, c]

export const steps: Step[] = [
  {
    title: 'Styles are objects',
    caption:
      'There is no CSS file and no selector. A style is a plain object of properties, and StyleSheet.create just gives you the objects back to pass around.',
    line: 6,
    left: [],
    mid: sheet,
    right: [],
    out: [],
  },
  {
    title: 'Later wins',
    caption:
      'A style prop can be an array. StyleSheet.flatten merges it left to right, the way React Native does: wide comes later, so padding is 16; color stays from card.',
    line: 11,
    left: [],
    mid: [...sheet, p('flat', 'padding: 16', 'ok')],
    right: [],
    out: upTo(1),
  },
  {
    title: 'Each element is a native view',
    caption:
      'View becomes a native view (a UIView or an android.view.View) and Text a native text view. There are no divs and no DOM.',
    line: 14,
    left: jsx,
    mid: [],
    right: views(
      view('View', 'run'),
      p('l', 'Text label', 'run'),
      p('pr', 'Text price', 'run'),
      p('c', 'Text cur', 'run'),
    ),
    out: upTo(1),
  },
  {
    title: 'A view gets its own style',
    caption: 'The View is given exactly the card object: padding 8 and color red. Nothing is added from anywhere else.',
    line: 25,
    left: jsx,
    mid: [p('card', 'card: 8, red', 'held')],
    right: views(
      view('View: card', 'ok'),
      p('l', 'Text label', 'held'),
      p('pr', 'Text price', 'held'),
      p('c', 'Text cur', 'held'),
    ),
    out: upTo(2),
  },
  {
    title: 'No cascade from a View',
    caption:
      'The label gets no style at all. color: red on the View does nothing: a View has no text, and nothing flows from a View into the Text inside it. The label shows in the default colour.',
    line: 25,
    left: jsx,
    mid: [],
    right: views(
      view('View: card', 'held'),
      p('l', 'label: none', 'lost'),
      p('pr', 'Text price', 'held'),
      p('c', 'Text cur', 'held'),
    ),
    out: upTo(3),
  },
  {
    title: 'Text inside Text inherits',
    caption:
      'The price is green and the nested cur has no style of its own. On a phone cur shows green too: nested Text becomes one native text with spans, and spans inherit from the outer Text.',
    line: 17,
    left: jsx,
    mid: [],
    right: views(
      view('View: card', 'held'),
      p('l', 'label: none', 'lost'),
      p('pr', 'price: green', 'ok'),
      p('c', 'cur: inherits', 'ok'),
    ),
    out: upTo(5),
  },
  {
    title: 'The tree is native types',
    caption:
      'toJSON shows the host tree React Native hands to the native side: a View with two Text children. That tree, not HTML, is what reaches the screen.',
    line: 29,
    left: jsx,
    mid: [],
    right: views(view('View', 'held'), p('l', 'Text', 'held'), p('pr', 'Text', 'held'), p('c', 'Text (span)', 'held')),
    out: upTo(6),
  },
  {
    title: 'Layout defaults differ too',
    caption:
      'Every View is a flex container. Yoga, the layout engine, defaults to column, stretch and flexShrink 0, unlike the web. Yoga runs in native code, so Jest has no sizes to print.',
    line: 14,
    left: jsx,
    mid: [p('dir', 'column', 'held'), p('al', 'stretch', 'held'), p('sh', 'flexShrink: 0', 'held')],
    right: views(view('View', 'held'), p('l', 'Text', 'held'), p('pr', 'Text', 'held'), p('c', 'Text (span)', 'held')),
    out: upTo(6),
  },
]
