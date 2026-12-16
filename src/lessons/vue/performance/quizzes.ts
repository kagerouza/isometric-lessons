/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-vue-lesson.mjs (real Vue 3.5 and Pinia), three times
 * with identical output. Quizzes leave out the `import … from 'vue'` line; the checker adds it. Answers are the printed
 * lines joined with " · ".
 */
export const quizzes = [
  {
    code: `// PR: "Perf: todos is big, use shallowRef."
const todos = shallowRef([])
watchEffect(() => {
  console.log('count:', todos.value.length)
}, { flush: 'sync' })

todos.value.push('milk')
todos.value.push('tea')
console.log('length now', todos.value.length)`,
    answer: 'count: 0 · length now 2',
  },
  {
    code: `const sel = ref(1)
let renders = 0
createApp({
  setup: () => ({ sel, rows: [1, 2, 3, 4],
    show: (id) => (renders++, id) }),
  template: \`<p v-for="id in rows" :key="id"
    :class="{ on: id === sel }">{{ show(id) }}</p>\`,
}).mount('#app')

sel.value = 3
await tick()
console.log('renders:', renders)`,
    answer: 'renders: 8',
  },
  {
    code: `class Player {
  #time = 0
  get time() { return this.#time }
}

const a = reactive({ player: new Player() })
try {
  console.log('a:', a.player.time)
} catch (e) {
  console.log('a threw', e.constructor.name)
}

const b = reactive({ player: markRaw(new Player()) })
console.log('b:', b.player.time)`,
    answer: 'a threw TypeError · b: 0',
  },
]
