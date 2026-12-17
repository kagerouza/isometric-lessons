/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-rn.mjs (React Native 0.89 under Jest), three
 * times with identical output; answers are the printed lines, joined with " · ".
 */
export const quizzes = [
  {
    code: `// PR: "Set the font once on the root View, so every
// Text on the screen uses Inter."
import { Text, View } from 'react-native'
import { render, screen } from
  '@testing-library/react-native'

await render(
  <View
    testID="root"
    style={{ fontFamily: 'Inter' }}
  >
    <Text testID="title">Orders</Text>
  </View>,
)
const font = (id) =>
  screen.getByTestId(id).props.style?.fontFamily
console.log('root:', font('root'))
console.log('title:', font('title') ?? 'default')`,
    answer: 'root: Inter · title: default',
  },
  {
    code: `import { StyleSheet } from 'react-native'

const s = StyleSheet.create({
  button: { padding: 12, backgroundColor: 'gray' },
  primary: { backgroundColor: 'blue' },
})
const disabled = false
const style = StyleSheet.flatten([
  { backgroundColor: 'red' },
  s.button,
  disabled && { opacity: 0.5 },
  s.primary,
])
console.log(style)`,
    answer: "{ backgroundColor: 'blue', padding: 12 }",
  },
  {
    code: `import { StyleSheet } from 'react-native'

const base = { padding: 8, margin: 4 }
const override = { padding: undefined }
console.log(StyleSheet.flatten([base, override]))`,
    answer: '{ padding: undefined, margin: 4 }',
  },
]
