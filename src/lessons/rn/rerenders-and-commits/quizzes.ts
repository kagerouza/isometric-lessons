/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-rn.mjs (React Native 0.89 under Jest), three
 * times with identical output; answers are the printed lines, joined with " · ".
 */
export const quizzes = [
  {
    code: `// PR: "Wrap Row in memo so typing in the search box
// stops re-rendering it."
import { createContext, memo, useContext, useState }
  from 'react'
import { Text, TextInput, View } from 'react-native'
import { render, fireEvent, screen } from
  '@testing-library/react-native'

const Theme = createContext(null)
let renders = 0
const Row = memo(() => {
  const { color } = useContext(Theme)
  renders++
  return <Text style={{ color }}>Row</Text>
})
function Screen() {
  const [q, setQ] = useState('')
  return (
    <Theme.Provider value={{ color: 'black' }}>
      <View>
        <TextInput value={q} onChangeText={setQ} />
        <Row />
      </View>
    </Theme.Provider>
  )
}
await render(<Screen />)
renders = 0
const input = screen.getByDisplayValue('')
await fireEvent.changeText(input, 'a')
console.log('Row renders after typing:', renders)`,
    answer: 'Row renders after typing: 1',
  },
  {
    code: `import { useState } from 'react'
import { Pressable, Text } from 'react-native'
import { render, fireEvent, screen } from
  '@testing-library/react-native'

let renders = 0
function Counter() {
  const [n, setN] = useState(0)
  renders++
  return (
    <Pressable onPress={() => setN(0)}>
      <Text>{n}</Text>
    </Pressable>
  )
}
await render(<Counter />)
renders = 0
const button = screen.getByText('0')
await fireEvent.press(button)
await fireEvent.press(button)
console.log('renders:', renders)`,
    answer: 'renders: 0',
  },
  {
    code: `import { memo, useMemo, useState } from 'react'
import { Pressable, Text, View } from 'react-native'
import { render, fireEvent, screen } from
  '@testing-library/react-native'

let renders = 0
const Badge = memo(({ style }) => {
  renders++
  return <View style={style} />
})
function Screen() {
  const [n, setN] = useState(0)
  const red = useMemo(() => ({ color: 'red' }), [n])
  return (
    <Pressable onPress={() => setN(n + 1)}>
      <Text>tap</Text>
      <Badge style={red} />
    </Pressable>
  )
}
await render(<Screen />)
renders = 0
await fireEvent.press(screen.getByText('tap'))
console.log('Badge renders:', renders)`,
    answer: 'Badge renders: 1',
  },
]
