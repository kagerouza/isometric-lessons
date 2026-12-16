/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-vue-lesson.mjs (real Vue 3.5), three times
 * with identical output. Quizzes leave out the `import … from 'vue'` line; the checker adds it. Answers are the printed
 * lines joined with " · ".
 */
export const quizzes = [
  {
    code: `// PR: "useTodos: reset() now just swaps in
// a fresh reactive object. Simpler!"
let todos = reactive({ items: ['milk'] })
function reset() {
  todos = reactive({ items: [] })
}

watchEffect(() => {
  console.log('showing', todos.items.length)
}, { flush: 'sync' })

reset()
todos.items.push('eggs')
console.log('todos has', todos.items.length)`,
    answer: 'showing 1 · todos has 1',
  },
  {
    code: `const n = ref(1)
const state = reactive({
  n,
  list: [n],
  map: new Map([['n', n]]),
})

console.log(state.n + 1)
console.log(state.list[0] + 1)
console.log(state.map.get('n') + 1)`,
    answer: '2 · [object Object]1 · [object Object]1',
  },
  {
    code: `const state = reactive({ a: 1, b: 1 })
const { a } = state
const b = toRef(state, 'b')

state.a = 2
state.b = 2
b.value = 3
console.log(a, b.value, state.b)`,
    answer: '1 3 3',
  },
]
