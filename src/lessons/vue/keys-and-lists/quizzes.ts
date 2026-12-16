/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-vue-lesson.mjs (real Vue 3.5), three times
 * with identical output. Quizzes leave out the `import … from 'vue'` line; the checker adds it. Answers are the printed
 * lines joined with " · ".
 */
export const quizzes = [
  {
    code: `// PR: "Todo list: ids aren't needed,
// the index is a fine key."
const todos = ref(['bread', 'eggs'])
createApp({
  template: \`<p v-for="(t, i) in todos" :key="i">
    {{ t }} <input placeholder="note" /></p>\`,
  setup: () => ({ todos }),
}).mount('#app')

await type('input', 'whole grain')
todos.value.unshift('milk')
await tick()
for (const p of document.querySelectorAll('p'))
  console.log(p.textContent.trim(),
    '→', p.querySelector('input').value || '-')`,
    answer: 'milk → whole grain · bread → - · eggs → -',
  },
  {
    code: `// @file: Profile.vue
<script setup>
import { ref, onMounted } from 'vue'
defineProps({ id: Number })
const draft = ref('')
onMounted(() => console.log('mounted'))
</script>
<template><input v-model="draft" /></template>

// @file: main.js
import Profile from './Profile.vue'
const userId = ref(1)
createApp({
  components: { Profile },
  template: '<Profile :id="userId" :key="userId"/>',
  setup: () => ({ userId }),
}).mount('#app')

await type('input', 'hi')
userId.value = 2
await tick()
const v = document.querySelector('input').value
console.log('draft:', v || 'empty')`,
    answer: 'mounted · mounted · draft: empty',
  },
  {
    code: `const names = ref(['Ana', 'Ben'])
createApp({
  template: \`<li v-for="n in names" :key="n">
    {{ n }}</li>\`,
  setup: () => ({ names }),
}).mount('#app')

names.value = ['Ben', 'Ana', 'Ana']
await tick()
console.log(document.querySelectorAll('li').length)`,
    answer: 'warn · [Vue warn]: Duplicate keys found during update: "Ana" Make sure keys are unique. · 3',
  },
]
