/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-vue-lesson.mjs (real Vue 3.5), three times
 * with identical output. Quizzes leave out the `import … from 'vue'` line in main.js; the checker adds it. Components
 * keep their imports. Answers are the printed lines joined with " · ".
 */
export const quizzes = [
  {
    code: `// @file: Search.vue
<script setup>
// PR: "Search: close on Escape, and remove
// the listener on unmount so nothing leaks."
import { onUnmounted } from 'vue'
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') console.log('close')
})
onUnmounted(() => {
  window.removeEventListener('keydown', (e) => {
    if (e.key === 'Escape') console.log('close')
  })
  console.log('unmounted')
})
</script>
<template><input /></template>

// @file: main.js
import Search from './Search.vue'
const on = ref(true)
createApp({
  components: { Search },
  template: '<Search v-if="on" />',
  setup: () => ({ on }),
}).mount('#app')
const esc = () => window.dispatchEvent(
  new KeyboardEvent('keydown', { key: 'Escape' }))
esc()
on.value = false
await tick()
esc()`,
    answer: 'close · unmounted · close',
  },
  {
    code: `const log = (s) => () => console.log(s)
const Child = {
  setup() {
    onMounted(log('child mounted'))
    onUnmounted(log('child unmounted'))
  },
  render: () => h('i'),
}
const app = createApp({
  setup() {
    onMounted(log('parent mounted'))
    onBeforeUnmount(log('parent before unmount'))
    onUnmounted(log('parent unmounted'))
  },
  render: () => h(Child),
})
app.mount('#app')
app.unmount()`,
    answer: 'child mounted · parent mounted · parent before unmount · child unmounted · parent unmounted',
  },
  {
    code: `// @file: Tab.vue
<script setup>
import { ref, onUnmounted } from 'vue'
import { onActivated, onDeactivated } from 'vue'
const text = ref('')
onActivated(() => console.log('activated'))
onDeactivated(() => console.log('deactivated'))
onUnmounted(() => console.log('unmounted'))
</script>
<template><input v-model="text" /></template>

// @file: main.js
import Tab from './Tab.vue'
const on = ref(true)
createApp({
  components: { Tab },
  template: \`<KeepAlive>
    <Tab v-if="on" /></KeepAlive>\`,
  setup: () => ({ on }),
}).mount('#app')

await type('input', 'draft')
on.value = false
await tick()
on.value = true
await tick()
console.log(document.querySelector('input').value)`,
    answer: 'activated · deactivated · activated · draft',
  },
]
