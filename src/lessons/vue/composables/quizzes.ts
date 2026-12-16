/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-vue-lesson.mjs (real Vue 3.5), three times
 * with identical output. Quizzes leave out the `import … from 'vue'` line; the checker adds it. Answers are the printed
 * lines joined with " · ".
 */
export const quizzes = [
  {
    code: `// PR: "useUser(id) loads the user for a card."
const user = ref(null)
function useUser(id) {
  user.value = { name: 'user ' + id }
  return { user }
}

const card1 = useUser(1)
const card2 = useUser(2)
console.log(card1.user.value.name)
console.log(card2.user.value.name)`,
    answer: 'user 2 · user 2',
  },
  {
    code: `function useMouse() {
  const x = ref(0)
  const move = (v) => { x.value = v }
  return { x: x.value, move }
}

const { x, move } = useMouse()
move(42)
console.log('x is', x)`,
    answer: 'x is 0',
  },
  {
    code: `let state
function useSettings() {
  if (!state) state = reactive({ theme: 'light' })
  return state
}

const header = useSettings()
const footer = useSettings()
header.theme = 'dark'
console.log(footer.theme, header === footer)`,
    answer: 'dark true',
  },
]
