/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-vue-lesson.mjs (real Vue 3.5), three times
 * with identical output. Quizzes leave out the `import … from 'vue'` line; the checker adds it. Answers are the printed
 * lines joined with " · ".
 */
export const quizzes = [
  {
    code: `// @file: Row.vue
<script setup>
// PR: "Row: the +1 button now updates qty
// directly, no emit boilerplate needed."
const props = defineProps({ item: Object })
const more = () => props.item.qty++
</script>
<template>
  <button @click="more">{{ item.qty }}</button>
</template>

// @file: main.js
import Row from './Row.vue'
const cart = reactive([{ qty: 1 }])
createApp({
  components: { Row },
  template: '<Row :item="cart[0]" />',
  setup: () => ({ cart }),
}).mount('#app')

await click('button')
console.log(html('button'), '· parent', cart[0].qty)`,
    answer: '2 · parent 2',
  },
  {
    code: `// @file: Toggle.vue
<script setup>
const on = defineModel()
</script>
<template>
  <button @click="on = !on">{{ on }}</button>
</template>

// @file: main.js
import Toggle from './Toggle.vue'
const open = ref(false)
createApp({
  components: { Toggle },
  template: '<Toggle :model-value="open" />',
  setup: () => ({ open }),
}).mount('#app')

await click('button')
console.log(html('button'), '· open', open.value)`,
    answer: 'true · open false',
  },
  {
    code: `// @file: Title.vue
<script setup>
const emit = defineEmits(['update:modelValue'])
</script>
<template>
  <button @click="emit('update:modelValue', 'B')">
    rename
  </button>
</template>

// @file: main.js
import Title from './Title.vue'
const title = ref('A')
createApp({
  components: { Title },
  template: '<Title v-model:title="title" />',
  setup: () => ({ title }),
}).mount('#app')

await click('button')
console.log('title', title.value)
console.log(html())`,
    answer: 'title A · <button title="A"> rename </button>',
  },
]
