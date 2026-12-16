/**
 * Quiz code and answers: language-neutral. Each was built and run with scripts/check-nuxt-lesson.mjs (real Nuxt 4.7),
 * three times with identical output. Answers are the printed lines joined with " · ".
 */
export const quizzes = [
  {
    code: `// PR: "Load the cart on the cart page."
// @file: server/api/cart.ts
export default defineEventHandler(() => {
  console.log('cart api')
  return { items: 2 }
})

// @file: app/pages/cart.vue
<script setup lang="ts">
const cart = await $fetch('/api/cart')
</script>
<template><p>{{ cart.items }} items</p></template>

// @file: run.js
const tab = await open('/cart')
console.log(await tab.text('p'))`,
    answer: 'server · cart api · server · cart api · 2 items',
  },
  {
    code: `// @file: server/api/me.ts
export default defineEventHandler(() => {
  console.log('me api')
  return { name: 'Ana' }
})

// @file: app/components/Avatar.vue
<script setup lang="ts">
const { data } = await useFetch('/api/me')
</script>
<template><b>{{ data?.name }}</b></template>

// @file: app/pages/index.vue
<template><Avatar /> <Avatar /></template>

// @file: run.js
const tab = await open('/')
console.log(await tab.text('#__nuxt'))`,
    answer: 'server · me api · server · me api · Ana Ana',
  },
  {
    code: `// @file: server/api/stock.ts
export default defineEventHandler(() => {
  console.log('stock api')
  return { left: 3 }
})

// @file: app/pages/index.vue
<script setup lang="ts">
const left = ref<number | null>(null)
onMounted(async () => {
  left.value = (await $fetch('/api/stock')).left
})
</script>
<template><p>left: {{ left ?? '?' }}</p></template>

// @file: run.js
const html = await page('/')
console.log(html.match(/<p>(.*?)<\\/p>/)[1])
const tab = await open('/')
console.log(await tab.text('p'))`,
    answer: 'left: ? · server · stock api · left: 3',
  },
]
