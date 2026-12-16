/**
 * Quiz code and answers: language-neutral. Each was built and run with scripts/check-nuxt-lesson.mjs (real Nuxt 4.7),
 * three times with identical output. Answers are the printed lines joined with " · ".
 */
export const quizzes = [
  {
    code: `// PR: "Orders page: lazy, so links open instantly."
// @file: server/api/orders.ts
export default defineEventHandler(async () => {
  await new Promise((r) => setTimeout(r, 500))
  return [{ id: 1 }, { id: 2 }]
})

// @file: app/pages/index.vue
<template>
  <NuxtLink to="/orders">orders</NuxtLink>
</template>

// @file: app/pages/orders.vue
<script setup lang="ts">
const { data } = await useFetch('/api/orders', {
  lazy: true,
})
</script>
<template><p>{{ data.length }} orders</p></template>

// @file: run.js
const html = await page('/orders')
console.log(html.match(/<p>.*?<\\/p>/)[0])
const tab = await open('/')
await tab.click('a')`,
    answer: '<p>2 orders</p> · browser · error · TypeError: Cannot read properties of undefined (reading \'length\') · browser · error · TypeError: Cannot read properties of undefined (reading \'length\')',
  },
  {
    code: `// @file: server/api/search.ts
export default defineEventHandler((e) => {
  console.log('search', getQuery(e).q)
  return []
})

// @file: app/pages/index.vue
<script setup lang="ts">
const q = ref('tea')
await useFetch('/api/search', {
  query: { q: q.value },
})
</script>
<template>
  <button @click="q = 'jam'">{{ q }}</button>
</template>

// @file: run.js
const tab = await open('/')
await tab.click('button')
console.log(await tab.text('button'))`,
    answer: 'server · search tea · jam',
  },
  {
    code: `// @file: server/api/tips.ts
export default defineEventHandler(
  () => ['drink water'])

// @file: app/pages/index.vue
<script setup lang="ts">
const { data, status } = useFetch('/api/tips', {
  server: false,
})
</script>
<template>
  <p v-if="status === 'success'">{{ data?.[0] }}</p>
  <p v-else>{{ status }}</p>
</template>

// @file: run.js
const html = await page('/')
console.log(html.match(/<p>.*?<\\/p>/)[0])
const tab = await open('/')
console.log(await tab.html('p'))`,
    answer: '<p>idle</p> · browser · error · Hydration completed but contains mismatches. · drink water',
  },
]
