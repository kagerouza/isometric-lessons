/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-vue-lesson.mjs (real Vue 3.5), three times
 * with identical output. Quizzes leave out the `import … from 'vue'` line; the checker adds it. Answers are the printed
 * lines joined with " · ".
 */
export const quizzes = [
  {
    code: `// PR: "After sending, scroll to the newest
// message on screen."
const msgs = ref(['hi'])
createApp({
  setup: () => ({ msgs }),
  template: \`<li v-for="m in msgs">{{ m }}</li>\`,
}).mount('#app')

function send(text) {
  msgs.value.push(text)
  const items = document.querySelectorAll('li')
  const newest = items[items.length - 1]
  console.log('scroll to:', newest.textContent)
}
send('hello')`,
    answer: 'scroll to: hi',
  },
  {
    code: `const n = ref(0)
createApp({
  setup: () => ({ n }),
  template: \`{{ n }}\`,
}).mount('#app')
const show = (tag) => () => console.log(tag, html())

Promise.resolve().then(show('A'))
n.value = 1
Promise.resolve().then(show('B'))
await nextTick()
show('C')()`,
    answer: 'A 0 · B 1 · C 1',
  },
  {
    code: `const n = ref(0)
const double = ref(0)
watch(n, (v) => {
  double.value = v * 2
})
createApp({
  setup() {
    onUpdated(() => console.log('updated', html()))
    return { n, double }
  },
  template: \`{{ n }}/{{ double }}\`,
}).mount('#app')

n.value = 5
await nextTick()`,
    answer: 'updated 5/10',
  },
]
