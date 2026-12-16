/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-vue-lesson.mjs (real Vue 3.5), three times
 * with identical output. Quizzes leave out the `import … from 'vue'` line; the checker adds it. Answers are the printed
 * lines joined with " · ".
 */
export const quizzes = [
  {
    code: `// PR: "Search: show the matching user name."
const pending = {}
const load = (q) =>
  new Promise((done) => (pending[q] = done))
const query = ref('an')
const shown = ref('')
watch(query, async (q) => {
  shown.value = await load(q)
}, { immediate: true })

query.value = 'ben'
await nextTick()
pending.ben('Ben')
pending.an('Ana')
await nextTick()
console.log('shown:', shown.value)`,
    answer: 'shown: Ana',
  },
  {
    code: `const n = ref(1)
createApp({ template: \`<p>{{ n }}</p>\`,
  setup: () => ({ n }) }).mount('#app')
const dom = () => html('p')

watch(n, () => console.log('pre', dom()))
watch(n, () => console.log('post', dom()),
  { flush: 'post' })
watch(n, () => console.log('sync', dom()),
  { flush: 'sync' })

n.value = 2
console.log('set')
await nextTick()`,
    answer: 'sync 1 · set · pre 1 · post 2',
  },
  {
    code: `const state = reactive({ user: { name: 'Ana' } })
watch(state, () => console.log('A'))
watch(() => state.user, () => console.log('B'))
watch(() => state.user.name, () => console.log('C'))

state.user.name = 'Ben'
await nextTick()
console.log('--')
state.user = { name: 'Ben' }
await nextTick()`,
    answer: 'A · C · -- · A · B',
  },
]
