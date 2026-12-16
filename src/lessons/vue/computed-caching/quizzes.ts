/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-vue-lesson.mjs (real Vue 3.5), three times
 * with identical output. Quizzes leave out the `import … from 'vue'` line; the checker adds it. Answers are the printed
 * lines joined with " · ".
 */
export const quizzes = [
  {
    code: `// PR: "Record a 'viewed' event each time
// the unread badge is computed."
const events = []
const unread = ref(3)
const badge = computed(() => {
  events.push('viewed')
  return unread.value > 0 ? unread.value : ''
})

unread.value = 5
unread.value = 0
console.log('events:', events.length)
badge.value
badge.value
console.log('events:', events.length)`,
    answer: 'events: 0 · events: 1',
  },
  {
    code: `const n = ref(1)
const isBig = computed(() => n.value > 10)
watchEffect(() => {
  console.log('render, big:', isBig.value)
}, { flush: 'sync' })

n.value = 2
n.value = 3
n.value = 20
n.value = 30`,
    answer: 'render, big: false · render, big: true',
  },
  {
    code: `const first = ref('Ana')
const greeting = computed(() => 'Hi ' + first.value)

greeting.value = 'Hi Ben'
console.log(greeting.value)
first.value = 'Cem'
console.log(greeting.value)`,
    answer: 'warn · [Vue warn] Write operation failed: computed value is readonly · Hi Ana · Hi Cem',
  },
]
