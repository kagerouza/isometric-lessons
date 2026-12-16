/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-vue-lesson.mjs (real Vue 3.5), three times
 * with identical output. Quizzes leave out the `import … from 'vue'` line; the checker adds it. Answers are the printed
 * lines joined with " · ".
 */
export const quizzes = [
  {
    code: `// PR: "useCart: return the cart's fields
// so components can destructure them."
function useCart() {
  const cart = reactive({ count: 0 })
  const add = () => cart.count++
  return { ...cart, add }
}

const { count, add } = useCart()
add()
add()
console.log('count shows', count)`,
    answer: 'count shows 0',
  },
  {
    code: `const state = reactive({ a: 1, b: 2 })
let runs = 0
watchEffect(() => {
  runs++
  if (state.a > 5) console.log('b is', state.b)
}, { flush: 'sync' })

state.b = 3
state.a = 10
state.b = 4
console.log('runs:', runs)`,
    answer: 'b is 3 · b is 4 · runs: 3',
  },
  {
    code: `const list = reactive([])
watchEffect(() => {
  console.log('length', list.length)
}, { flush: 'sync' })

list.push('a')
list[0] = 'b'
list.length = 0`,
    answer: 'length 0 · length 1 · length 0',
  },
]
