/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-vue-lesson.mjs (real Vue 3.5), three times
 * with identical output. Quizzes leave out the `import … from 'vue'` line; the checker adds it. Answers are the printed
 * lines joined with " · ".
 */
export const quizzes = [
  {
    code: `// @file: Count.vue
<script setup>
import { inject } from 'vue'
const cart = inject('cart')
</script>
<template><i>{{ cart.length }}</i></template>

// @file: main.js
// PR: "Share the cart with every page:
// provide it once in App."
import Count from './Count.vue'
let cart = []
createApp({
  components: { Count },
  template: '<Count />',
  setup() { provide('cart', cart) },
}).mount('#app')

cart.push('tea')
cart = ['tea', 'jam']
await tick()
console.log('badge shows', html('i'))`,
    answer: 'badge shows 0',
  },
  {
    code: `// @file: Card.vue
<template>
  <h2><slot name="title">Untitled</slot></h2>
  <p><slot>No body</slot></p>
</template>

// @file: main.js
import Card from './Card.vue'
createApp({
  components: { Card },
  template: \`<Card>
    <template #title>Hello</template>
  </Card>\`,
}).mount('#app')
console.log(html())`,
    answer: '<h2>Hello</h2><p>No body</p>',
  },
  {
    code: `// @file: Leaf.vue
<script setup>
import { inject } from 'vue'
const theme = inject('theme')
</script>
<template><i>{{ theme }}</i></template>

// @file: Panel.vue
<script setup>
import { provide } from 'vue'
provide('theme', 'light')
</script>
<template><slot /></template>

// @file: main.js
import Leaf from './Leaf.vue'
import Panel from './Panel.vue'
createApp({
  components: { Leaf, Panel },
  template: '<Leaf /><Panel><Leaf /></Panel>',
  setup() { provide('theme', 'dark') },
}).mount('#app')
console.log(html())`,
    answer: '<i>dark</i><i>light</i>',
  },
]
